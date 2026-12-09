import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  writeBatch,
  query,
  where,
  orderBy,
  limit,
  CollectionReference,
  DocumentReference,
  QueryConstraint,
  WhereFilterOp,
  OrderByDirection,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export function sanitizeForFirestore(value: any): any {
  if (value === undefined) return null;
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value.map((item) => (item === undefined ? null : sanitizeForFirestore(item)));
  }
  if (value instanceof Date) return value.toISOString();
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined) {
      out[k] = sanitizeForFirestore(v);
    }
  }
  return out;
}

export interface WrappedDocRef {
  id: string;
  _ref: DocumentReference;
  get: () => Promise<{
    id: string;
    exists: boolean;
    ref: WrappedDocRef;
    data: () => any;
  }>;
  set: (data: any, options?: { merge?: boolean }) => Promise<void>;
  update: (data: any) => Promise<void>;
  delete: () => Promise<void>;
}

function wrapDocRef(docRef: DocumentReference): WrappedDocRef {
  return {
    id: docRef.id,
    _ref: docRef,
    async get() {
      const snap = await getDoc(docRef);
      return {
        id: snap.id,
        exists: snap.exists(),
        ref: wrapDocRef(docRef),
        data: () => snap.data(),
      };
    },
    async set(data: any, options?: { merge?: boolean }) {
      const clean = sanitizeForFirestore(data);
      if (options?.merge) {
        await setDoc(docRef, clean, { merge: true });
      } else {
        await setDoc(docRef, clean);
      }
    },
    async update(data: any) {
      const clean = sanitizeForFirestore(data);
      await updateDoc(docRef, clean);
    },
    async delete() {
      await deleteDoc(docRef);
    },
  };
}

function wrapQuery(colRef: CollectionReference, constraints: QueryConstraint[] = []) {
  return {
    where(field: string, op: WhereFilterOp, value: any) {
      return wrapQuery(colRef, [...constraints, where(field, op, value)]);
    },
    orderBy(field: string, direction: OrderByDirection = 'asc') {
      return wrapQuery(colRef, [...constraints, orderBy(field, direction)]);
    },
    limit(count: number) {
      return wrapQuery(colRef, [...constraints, limit(count)]);
    },
    doc(id: string): WrappedDocRef {
      return wrapDocRef(doc(colRef, id));
    },
    async add(data: any): Promise<WrappedDocRef> {
      const clean = sanitizeForFirestore(data);
      const added = await addDoc(colRef, clean);
      return wrapDocRef(added);
    },
    async get() {
      const q = constraints.length > 0 ? query(colRef, ...constraints) : colRef;
      const snap = await getDocs(q);
      return {
        empty: snap.empty,
        size: snap.size,
        docs: snap.docs.map((d) => ({
          id: d.id,
          exists: true,
          ref: wrapDocRef(d.ref),
          data: () => d.data(),
        })),
      };
    },
  };
}

export const db = {
  collection(path: string) {
    return wrapQuery(collection(firestoreDb, path));
  },
  batch() {
    const wb = writeBatch(firestoreDb);
    return {
      set(ref: WrappedDocRef | DocumentReference, data: any, options?: { merge?: boolean }) {
        const target = '_ref' in ref ? ref._ref : ref;
        const clean = sanitizeForFirestore(data);
        if (options?.merge) {
          wb.set(target, clean, { merge: true });
        } else {
          wb.set(target, clean);
        }
      },
      update(ref: WrappedDocRef | DocumentReference, data: any) {
        const target = '_ref' in ref ? ref._ref : ref;
        wb.update(target, sanitizeForFirestore(data));
      },
      delete(ref: WrappedDocRef | DocumentReference) {
        const target = '_ref' in ref ? ref._ref : ref;
        wb.delete(target);
      },
      async commit() {
        await wb.commit();
      },
    };
  },
};

export type FirestoreAdapter = typeof db;
