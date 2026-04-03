import * as admin from "firebase-admin";

// Ensure firebase-admin is only imported and used on the server side
if (typeof window !== 'undefined') {
  throw new Error('firebase-admin should only be used on the server side');
}

const initializeFirebaseAdmin = () => {
  if (admin.apps.length) return admin.app();

  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  
  if (serviceAccount) {
    try {
      return admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(serviceAccount)),
        projectId: "deskey-cdfe7",
      });
    } catch (error) {
      console.error("Firebase admin initialization error:", error);
      return null;
    }
  } else {
    console.warn("FIREBASE_SERVICE_ACCOUNT environment variable is not set. Firebase Admin features will be unavailable.");
    return null;
  }
};

export const getAdminAuth = () => {
  const app = initializeFirebaseAdmin();
  if (app) return admin.auth(app);
  return null;
};

export const getAdminDb = () => {
  const app = initializeFirebaseAdmin();
  if (app) return admin.firestore(app);
  return null;
};

export const getAdminStorage = () => {
  const app = initializeFirebaseAdmin();
  if (app) return admin.storage(app);
  return null;
};
