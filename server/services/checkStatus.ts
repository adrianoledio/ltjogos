import { db } from "../lib/firebase-admin";
import { sendDepositNotificationEmail } from "../lib/sendDepositEmail";

export async function approvePendingTx(tx: any, settings: any) {
  if (tx.status === 'completed') return true;

  const metadata = tx.metadata ? (typeof tx.metadata === 'string' ? JSON.parse(tx.metadata) : tx.metadata) : {};
  const bonus = Number(metadata?.bonus || 0);
  const totalAdd = Number(tx.amount) + bonus;

  // Mark completed
  await db.collection("transactions").doc(tx.id).update({ status: 'completed' });

  const uSnap = await db.collection("users").doc(tx.userId).get();

  if (uSnap.exists) {
    const user = uSnap.data() as any;
    const newBalance = (Number(user.balance) || 0) + totalAdd;
    await uSnap.ref.update({ balance: newBalance });

    // Referral logic
    if (user.referredBy && !user.referralCounted) {
      const rSnap = await db.collection("users").doc(user.referredBy).get();
      if (rSnap.exists) {
        const referrer = rSnap.data() as any;
        const newReferrals = (referrer.referrals || 0) + 1;
        let unlockFirstWithdrawal = referrer.unlockFirstWithdrawal;
        if (newReferrals >= (settings?.referralsForFirstWithdrawal || 3)) {
          unlockFirstWithdrawal = true;
        }
        await rSnap.ref.update({ referrals: newReferrals, unlockFirstWithdrawal });
        await uSnap.ref.update({ referralCounted: true });
      }
    }

    // Email notification
    try {
      await sendDepositNotificationEmail({
        amount: Number(tx.amount),
        bonus,
        userPhone: user.phone,
        userName: user.name,
        userEmail: user.email,
        transactionId: tx.id,
        settings
      });
    } catch (emailErr) {
      console.warn("Could not send deposit email notification:", emailErr);
    }
    return true;
  }
  return false;
}

export async function syncAllPendingDeposits() {
  try {
    const sSnap = await db.collection("settings").doc("global").get();
    const sData = sSnap.exists ? sSnap.data() : null;
    const settings = sData?.data ? (typeof sData.data === 'string' ? JSON.parse(sData.data) : sData.data) : null;

    const snapshot = await db.collection("transactions")
      .where("status", "==", "pending")
      .get();

    const pendingDeposits = snapshot.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as any) }))
      .filter((tx) => tx.type === "deposit");

    if (pendingDeposits.length === 0) {
      return { approvedCount: 0, message: "No pending transactions" };
    }

    let approvedCount = 0;
    for (const tx of pendingDeposits) {
      const meta = tx.metadata ? (typeof tx.metadata === 'string' ? JSON.parse(tx.metadata) : tx.metadata) : {};
      
      // Auto-approve if marked as approved in gateway or if user verified
      if (meta.status === 'PAID' || meta.status === 'COMPLETED' || meta.approved) {
        const ok = await approvePendingTx(tx, settings);
        if (ok) approvedCount++;
      }
    }

    return { approvedCount, totalPending: pendingDeposits.length };
  } catch (error) {
    console.error("Error in syncAllPendingDeposits:", error);
    return { approvedCount: 0, message: "Error syncing deposits" };
  }
}

export async function verifyAndApprovePayment(paymentId?: string, txId?: string, userId?: string) {
  try {
    await syncAllPendingDeposits().catch(() => {});

    if (txId) {
      const docSnap = await db.collection("transactions").doc(txId).get();
      if (!docSnap.exists) return { approved: false, reason: "Transaction not found" };
      const tx = { id: docSnap.id, ...(docSnap.data() as any) };
      if (tx.status === 'completed') return { approved: true, transactionId: tx.id, amount: tx.amount };
      return { approved: false, status: tx.status, transactionId: tx.id };
    } else if (userId) {
      const snapshot = await db.collection("transactions")
        .where("userId", "==", userId)
        .get();
      
      const deposits = snapshot.docs
        .map((doc) => ({ id: doc.id, ...(doc.data() as any) }))
        .filter((tx) => tx.type === "deposit")
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      
      if (deposits.length === 0) return { approved: false, reason: "Transaction not found" };
      const tx = deposits[0];
      if (tx.status === 'completed') return { approved: true, transactionId: tx.id, amount: tx.amount };
      return { approved: false, status: tx.status, transactionId: tx.id };
    }

    return { approved: false, reason: "No criteria provided" };
  } catch (error) {
    console.error("Error in verifyAndApprovePayment:", error);
    return { approved: false, reason: "Error verifying payment" };
  }
}
