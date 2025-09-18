
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBs9HFRc0hqqm5wk8eDDLrQKxmdNl-XVCM",
  authDomain: "constructconnect-crm-sxm4q.firebaseapp.com",
  projectId: "constructconnect-crm-sxm4q",
  storageBucket: "constructconnect-crm-sxm4q.firebasestorage.app",
  messagingSenderId: "42897970159",
  appId: "1:42897970159:web:cc5b730508568dd5d35c1a"
};

let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const db = getFirestore(app);
const auth: Auth = getAuth(app);

export { db, auth };
