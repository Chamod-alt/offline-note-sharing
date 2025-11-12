// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // For Firestore
import { getDatabase } from "firebase/database";   // For Realtime Database
import { getAuth , GoogleAuthProvider } from "firebase/auth";
import { getStorage } from "firebase/storage";           // For Authentication

const firebaseConfig = {
  apiKey: "AIzaSyBu47gzhfRNwC0p8gvKqunA-zHcGssdUpw",
  authDomain: "offline-app-2c865.firebaseapp.com",
  databaseURL: "https://offline-app-2c865-default-rtdb.firebaseio.com",
  projectId: "offline-app-2c865",
  storageBucket: "offline-app-2c865.firebasestorage.app",
  messagingSenderId: "810281174145",
  appId: "1:810281174145:web:22c248f9232c1fdc047980",
  measurementId: "G-B4SH1H77BW"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const fdb = getFirestore(app); // Firestore
export const db = getDatabase(app);
 
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

/*{
  "rules": {
    ".read": true,
    ".write": true
  }
}*/