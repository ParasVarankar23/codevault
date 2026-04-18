import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyApxC1QO_2IzlcII4ImCqfKfFhnaL1Kp2s",
  authDomain: "editor-49eb0.firebaseapp.com",
  databaseURL: "https://editor-49eb0-default-rtdb.firebaseio.com",
  projectId: "editor-49eb0",

  // IMPORTANT: CHANGE THIS
  storageBucket: "editor-49eb0.appspot.com",

  messagingSenderId: "800577688811",
  appId: "1:800577688811:web:12bb9dac98a03357c0daae",
  measurementId: "G-8CZQ373056",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const storage = getStorage(app);


export default app;