import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCVBqqAQ-a3DF9TVaErNzRDuK0-Nk0BoVc",
  authDomain: "studio-4487645616-5a16e.firebaseapp.com",
  projectId: "studio-4487645616-5a16e",
  storageBucket: "studio-4487645616-5a16e.appspot.com",
  messagingSenderId: "1028318418369",
  appId: "1:1028318418369:web:9500a89de2ba532823a968",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
