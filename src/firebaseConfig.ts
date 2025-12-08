import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFunctions } from "firebase/functions";

// TODO: Replace the following with your app's actual Firebase project configuration
// You can find this in the Firebase Console -> Project Settings -> General -> Your Apps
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
export const functions = getFunctions(app); // We use this to call the backend
export const googleProvider = new GoogleAuthProvider();

export default app;
