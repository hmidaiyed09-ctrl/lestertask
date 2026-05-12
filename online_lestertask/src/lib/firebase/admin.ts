import * as admin from 'firebase-admin';

// Service account keys from environment variables
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

let adminApp: admin.app.App | null = null;

// Prevent multiple initializations
if (!admin.apps.length) {
  if (!privateKey || !clientEmail || !projectId) {
    console.error('Firebase Admin SDK configuration is missing or incomplete. Check your .env.local file.');
  } else {
    try {
      adminApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
        databaseURL: `https://${projectId}.firebaseio.com`,
      });
      console.log('Firebase Admin SDK initialized successfully.');
    } catch (error: any) {
      console.error('Firebase admin initialization error', error.stack);
    }
  }
}

// Export admin services with error handling
export const getAdminAuth = () => {
  if (!admin.apps.length) {
    throw new Error('Firebase Admin SDK is not initialized. Please check your environment configuration.');
  }
  return admin.auth();
};

export const getAdminDb = () => {
  if (!admin.apps.length) {
    throw new Error('Firebase Admin SDK is not initialized. Please check your environment configuration.');
  }
  return admin.firestore();
};

// Legacy exports for backward compatibility (will throw if not initialized)
export const adminAuth = admin.apps.length ? admin.auth() : null;
export const adminDb = admin.apps.length ? admin.firestore() : null;
