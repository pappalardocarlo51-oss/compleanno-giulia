import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDw2YTb2gAP0BYY8QnhObDdssIUnHycu8c',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'chessreview-mp-8472.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'chessreview-mp-8472',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'chessreview-mp-8472.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '231715465984',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:231715465984:web:4079017346703a5606a1e5',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const WATCHLIST_COLLECTION = 'giulia_watchlist';
