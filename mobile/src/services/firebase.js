// mobile/src/services/firebase.js
import { initializeApp, getApps } from "firebase/app";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBtjobpskJuTpQouoSDCJWbXE4lQDjPhkE",
  authDomain: "przegladtechniczny-6b336.firebaseapp.com",
  projectId: "przegladtechniczny-6b336",
  storageBucket: "przegladtechniczny-6b336.firebasestorage.app",
  messagingSenderId: "390111216383",
  appId: "1:390111216383:web:7adf0275431877706042ca",
  measurementId: "G-032BEY0YZ9"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

let dbInstance;
try {
  dbInstance = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
} catch (err) {
  try {
    dbInstance = initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
      localCache: memoryLocalCache(),
    });
  } catch {
    dbInstance = getFirestore(app);
  }
}

export const db = dbInstance;
export const auth = getAuth(app);
export const functions = getFunctions(app);
export { collection, addDoc, getDocs, query, orderBy, limit, Timestamp };
export default app;
