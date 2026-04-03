import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAF3hGs_O6dvEWBoXRfWtDbyGjIM4ND-Hg",
  authDomain: "deskey-cdfe7.firebaseapp.com",
  projectId: "deskey-cdfe7",
  storageBucket: "deskey-cdfe7.firebasestorage.app",
  messagingSenderId: "436377382863",
  appId: "1:436377382863:web:52f9f1e408da35db2d2cba",
  measurementId: "G-QX4MT2BWK5"
};

// Initialize Firebase (client-side safe)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize services
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

// Analytics is only supported in browser
export const getFirebaseAnalytics = async () => {
  if (typeof window !== "undefined") {
    const { getAnalytics, isSupported } = await import("firebase/analytics");
    const supported = await isSupported();
    if (supported) {
      return getAnalytics(app);
    }
  }
  return null;
};

export { app, db, auth, storage };
