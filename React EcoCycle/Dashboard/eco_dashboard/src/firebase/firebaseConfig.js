
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore'; 
import { getAuth } from 'firebase/auth';          
import { getStorage } from 'firebase/storage';    

const firebaseConfig = {
  apiKey: "AIzaSyD49nZmHBRM1UJVAzJw7nLfSuYGysW_DM4",
  authDomain: "ecocycle-678a0.firebaseapp.com",
  projectId: "ecocycle-678a0",
  storageBucket: "ecocycle-678a0.appspot.com",
  messagingSenderId: "784449642082",
  appId: "1:784449642082:web:xxxxxxxxxxxxxxxx"
};


const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
