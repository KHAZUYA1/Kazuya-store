// src/lib/firebase.ts
import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import type { Firestore } from "firebase/firestore";
import type { FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDzo9T_RflcmM6vqaz7jAlmJs1S09UeWjQ",
  authDomain: "kazuya-store-db.firebaseapp.com",
  projectId: "kazuya-store-db",
  storageBucket: "kazuya-store-db.firebasestorage.app",
  messagingSenderId: "403441636994",
  appId: "1:403441636994:web:396be296ed5f515caac69b",
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;

let dbPromise: Promise<Firestore> | null = null;
let storagePromise: Promise<FirebaseStorage> | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (appInstance) return appInstance;
  appInstance = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return appInstance;
}

// Instance Auth asli (aman untuk onAuthStateChanged & getModularInstance)
export const auth: Auth = (() => {
  if (authInstance) return authInstance;
  authInstance = getAuth(getFirebaseApp());
  return authInstance;
})();

export function getAuthInstance(): Promise<Auth> {
  return Promise.resolve(auth);
}

export function getDb(): Promise<Firestore> {
  if (dbInstance) return Promise.resolve(dbInstance);
  if (!dbPromise) {
    const app = getFirebaseApp();
    dbPromise = import("firebase/firestore").then(({ getFirestore }) => {
      const instance = getFirestore(app);
      dbInstance = instance;
      return instance;
    });
  }
  return dbPromise;
}

export function getStorageInstance(): Promise<FirebaseStorage> {
  if (storageInstance) return Promise.resolve(storageInstance);
  if (!storagePromise) {
    const app = getFirebaseApp();
    storagePromise = import("firebase/storage").then(({ getStorage }) => {
      const instance = getStorage(app);
      storageInstance = instance;
      return instance;
    });
  }
  return storagePromise;
}

export async function fetchHeroSectionsDoc(): Promise<Record<string, unknown> | null> {
  const [firestoreDb, firestore] = await Promise.all([
    getDb(),
    import("firebase/firestore"),
  ]);
  const snap = await firestore.getDoc(
    firestore.doc(firestoreDb, "content", "hero_sections"),
  );
  return snap.exists() ? (snap.data() as Record<string, unknown>) : null;
}