import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  GoogleAuthProvider,
} from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
} from "firebase/firestore";
import {
  getFunctions,
  connectFunctionsEmulator,
} from "firebase/functions";

// Your actual Firebase config (from Firebase Console -> Project Settings)
const firebaseConfig = {
  apiKey: "AIzaSyAQd9R_ZvFr9FudljtmvyOFrNKi765Y0_k",
  authDomain: "career-insight-engine.firebaseapp.com",
  projectId: "career-insight-engine",
  storageBucket: "career-insight-engine.firebasestorage.app",
  messagingSenderId: "954121021528",
  appId: "1:954121021528:web:9271bacfa589129188c22d",
  measurementId: "G-JTDX2G6DV3"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);

// Only run emulators during local dev
if (import.meta.env.DEV) {
  console.log("🔥 Using Firebase Emulators");

  connectAuthEmulator(auth, "http://localhost:9099");
  connectFirestoreEmulator(db, "localhost", 8080);
  connectFunctionsEmulator(functions, "localhost", 5001);
}

export const provider = new GoogleAuthProvider();
