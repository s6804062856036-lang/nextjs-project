import { initializeApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAlIMWfWtqCjd7gE74bS0Yw3UlNeLo-FPI",
  authDomain: "smart-labtop-cooling-pad.firebaseapp.com",
  databaseURL: "https://smart-labtop-cooling-pad-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smart-labtop-cooling-pad",
  storageBucket: "smart-labtop-cooling-pad.firebasestorage.app",
  messagingSenderId: "371453770425",
  appId: "1:371453770425:web:46e360e0bec58cf9ebb968"
};

console.log("Firebase apps:", getApps());

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
const database = getDatabase(app);

export { database };