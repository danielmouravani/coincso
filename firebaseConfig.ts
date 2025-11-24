import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// ------------------------------------------------------------------
// CONFIGURAÇÃO DO FIREBASE
// ------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyAGG6yb3urVdNWN-G-57KooumOtY_oyggk",
  authDomain: "coins-1e768.firebaseapp.com",
  projectId: "coins-1e768",
  storageBucket: "coins-1e768.firebasestorage.app",
  messagingSenderId: "862457837560",
  appId: "1:862457837560:web:a91ba246ac92e8a696080d"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Inicializa o Firestore
export const db = getFirestore(app);

// Flag para indicar que o Firebase está ativo
export const isFirebaseEnabled = true;

console.log("✅ Firebase inicializado com projeto:", firebaseConfig.projectId);