import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Firebase Console에서 등록한 웹 앱 설정
const firebaseConfig = {
  apiKey: "AIzaSyBJ8FDeS328RIQtyohVYJUmjQpOVHv_CSw",
  authDomain: "today-menu-in-hgu.firebaseapp.com",
  projectId: "today-menu-in-hgu",
  storageBucket: "today-menu-in-hgu.firebasestorage.app",
  messagingSenderId: "765640591485",
  appId: "1:765640591485:web:da52915e848d455d348914",
  measurementId: "G-P7R24BK9CF"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
