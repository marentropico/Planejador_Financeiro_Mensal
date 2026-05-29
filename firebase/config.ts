

import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAoImasN4qdj6HN0Tur2TkmRoQPks5mm5I",
  authDomain: "planejador-financeiro-umi.firebaseapp.com",
  projectId: "planejador-financeiro-umi",
  storageBucket: "planejador-financeiro-umi.firebasestorage.app",
  messagingSenderId: "982827251028",
  appId: "1:982827251028:web:09a37176fb9d4945fb44c1",
  measurementId: "G-QN5DHDVCWJ"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Initialize Firebase Authentication and get a reference to the service
export const auth = firebase.auth();

// Initialize Cloud Firestore and get a reference to the service
export const db = firebase.firestore();

// Initialize Google Auth Provider
export const googleProvider = new firebase.auth.GoogleAuthProvider();