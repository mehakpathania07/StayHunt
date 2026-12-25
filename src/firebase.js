import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: String(import.meta.env.VITE_FIREBASE_API_KEY || "").trim(),
  authDomain: String(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "").trim(),
  projectId: String(import.meta.env.VITE_FIREBASE_PROJECT_ID || "").trim(),
  storageBucket: String(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "").trim(),
  messagingSenderId: String(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "").trim(),
  appId: String(import.meta.env.VITE_FIREBASE_APP_ID || "").trim(),
};

const REQUIRED_KEYS = [
  ["apiKey", "VITE_FIREBASE_API_KEY"],
  ["authDomain", "VITE_FIREBASE_AUTH_DOMAIN"],
  ["projectId", "VITE_FIREBASE_PROJECT_ID"],
  ["appId", "VITE_FIREBASE_APP_ID"],
];

const missingKeys = REQUIRED_KEYS
  .filter(([field]) => !firebaseConfig[field])
  .map(([, envName]) => envName);

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

export const isStorageConfigured = Boolean(
  isFirebaseConfigured && firebaseConfig.storageBucket
);

let auth = null;
let db = null;
let storage = null;
let firebaseInitError = "";

if (isFirebaseConfigured) {
  if (missingKeys.length > 0) {
    console.warn(
      `StayHunt Firebase config is missing recommended environment variables: ${missingKeys.join(", ")}`
    );
  }
  try {
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    if (firebaseConfig.storageBucket) {
      try {
        storage = getStorage(app);
      } catch (storageErr) {
        console.warn("Firebase Storage initialization warning:", storageErr);
        storage = null;
      }
    } else {
      console.warn(
        "StayHunt: VITE_FIREBASE_STORAGE_BUCKET is not set. Provider document upload requires Firebase Storage."
      );
    }
  } catch (err) {
    console.error("Firebase initialization failed:", err);
    firebaseInitError = err?.message || "Firebase failed to initialize.";
    auth = null;
    db = null;
    storage = null;
  }
} else {
  firebaseInitError = `Missing required Firebase environment variables (${missingKeys.join(", ")}).`;
  console.warn(`StayHunt: ${firebaseInitError}`);
}

export { auth, db, storage, firebaseInitError };
