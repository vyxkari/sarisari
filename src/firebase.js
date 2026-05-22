import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

/**
 * ============================================================================
 * STUDENT GUIDE: HOW TO SET UP FIREBASE FOR YOUR SARI-SARI STORE PROJECT
 * ============================================================================
 * 
 * 1. Go to the Firebase Console: https://console.firebase.google.com/
 * 2. Click "Add Project" and name it "sari-sari-store" or similar.
 * 3. Once created, click the Web icon (</>) to register a new Web App.
 * 4. Copy the "firebaseConfig" object credentials shown on your screen.
 * 5. Replace the placeholder values in the `firebaseConfig` object below with your keys!
 * 6. In your Firebase Console sidebar, click "Firestore Database" under Build.
 * 7. Click "Create Database", choose your location, and set starting rules to "Test Mode"
 *    (or configure public read/writes: `allow read, write: if true;`) so you can save data!
 */

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAK7q7bifGhoItw62CF6icGRfZXXk7ZtfM",
  authDomain: "store-ec54c.firebaseapp.com",
  projectId: "store-ec54c",
  storageBucket: "store-ec54c.firebasestorage.app",
  messagingSenderId: "790608870876",
  appId: "1:790608870876:web:0290973d63021cc4bfa319",
  measurementId: "G-TN7FV1SQFD"
};

// ----------------------------------------------------------------------------
// AUTOMATIC FALLBACK DETECTOR
// ----------------------------------------------------------------------------
// We check if the student has replaced the placeholder values. 
// If they are still placeholders, the app gracefully falls back to Local Storage
// so that the project NEVER crashes and can be easily showcased offline!
export const isFirebaseConfigured =
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.includes('AIzaSyAK7q7bifGhoItw62CF6icGRfZXXk7ZtfM') &&
  firebaseConfig.projectId &&
  !firebaseConfig.projectId.includes('store-ec54c');

let db = null;
let app = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log('Successfully connected to cloud Firebase Firestore!');
  } catch (error) {
    console.error(' Error initializing Firebase connection', error);
  }
} else {
  console.log('Firebase credentials not supplied. Running in robust offline / local storage database mode.');
}

export { db };
