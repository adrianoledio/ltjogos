import type { FirestoreAdapter } from './lib/firebase-admin';

export class RtpMonitor {
  private db: FirestoreAdapter;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(db: FirestoreAdapter) {
    this.db = db;
  }

  public startMonitoring(intervalHours = 6) {
    console.log("Starting backend RTP monitoring service (Firestore)...");
    // Run once on startup after 10s
    setTimeout(() => {
      this.checkRtpCompliance();
    }, 10000);

    // Then periodically
    this.intervalId = setInterval(() => {
      this.checkRtpCompliance();
    }, intervalHours * 60 * 60 * 1000);
  }

  public stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  public async checkRtpCompliance() {
    try {
      console.log("Running scheduled RTP compliance verification...");

      // 1. Fetch recent transactions (single-field orderBy to avoid composite index requirement)
      const snapshot = await this.db.collection("transactions")
        .orderBy("date", "desc")
        .limit(2000)
        .get();

      const transactions = snapshot.docs
        .map((doc) => doc.data())
        .filter((tx: any) => tx.type === "bet" || tx.type === "win");

      if (transactions.length === 0) {
        console.log("RTP Monitor: No bet/win transactions recorded yet.");
        return;
      }

      // 2. Fetch games configured RTP
      const gamesSnapshot = await this.db.collection("games").get();
      const gameRtpMap: Record<string, number> = {};
      gamesSnapshot.docs.forEach((doc) => {
        const g = doc.data();
        gameRtpMap[doc.id] = g.rtp || 97;
      });

      // 3. Group bets and wins by gameId
      const stats: Record<string, { totalBets: number; totalWins: number; count: number }> = {};

      transactions.forEach((tx: any) => {
        const gId = tx.gameId || 'general';
        if (!stats[gId]) {
          stats[gId] = { totalBets: 0, totalWins: 0, count: 0 };
        }
        if (tx.type === 'bet') {
          stats[gId].totalBets += Number(tx.amount) || 0;
        } else if (tx.type === 'win') {
          stats[gId].totalWins += Number(tx.amount) || 0;
        }
        stats[gId].count++;
      });

      // 4. Analyze RTP compliance
      for (const [gameId, data] of Object.entries(stats)) {
        if (data.totalBets < 50) continue; // Skip low sample size

        const actualRtp = (data.totalWins / data.totalBets) * 100;
        const targetRtp = gameRtpMap[gameId] || 97.0;
        const variance = Math.abs(actualRtp - targetRtp);

        console.log(`[RTP Monitor] Game: ${gameId} | Total Bets: R$ ${data.totalBets.toFixed(2)} | Total Wins: R$ ${data.totalWins.toFixed(2)} | Actual RTP: ${actualRtp.toFixed(2)}% | Target RTP: ${targetRtp}%`);

        // If variance exceeds 4% tolerance on significant volume
        if (variance > 4.0 && data.totalBets > 200) {
          console.warn(`[RTP Alert] Desvio significativo detectado para ${gameId}: Desvio de ${variance.toFixed(2)}%`);

          try {
            await this.db.collection("notifications").add({
              title: `⚠️ Alerta de Desvio RTP (${gameId})`,
              message: `O RTP atual de ${actualRtp.toFixed(2)}% diverge do alvo configurado (${targetRtp}%). Verifique os parâmetros de premiação.`,
              type: 'warning',
              createdAt: new Date().toISOString()
            });
          } catch (notifErr) {
            console.warn("Could not insert RTP alert notification:", notifErr);
          }
        }
      }

      console.log("RTP compliance verification completed successfully.");
    } catch (err: any) {
      console.error("Error in RTP compliance check:", err);
    }
  }
}
