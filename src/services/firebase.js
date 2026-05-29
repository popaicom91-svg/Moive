import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut as fbSignOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

let firebaseAuth = null;

// Mock Auth Class for Simulator Mode
class MockAuth {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem('ag_mock_user')) || {
      uid: 'simulated-commander-117',
      email: 'commander@cosmic.os',
      displayName: 'Commander Nova',
      photoURL: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      rank: 'Quantum Explorer',
      level: 4,
      exp: 720,
      nextLevelExp: 1000
    };
    this.listeners = [];
  }

  onAuthStateChanged(callback) {
    this.listeners.push(callback);
    callback(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  async signInWithEmail(email, password) {
    await new Promise(r => setTimeout(r, 800));
    const user = {
      uid: 'simulated-user-' + email.split('@')[0],
      email: email,
      displayName: email.split('@')[0].toUpperCase(),
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      rank: 'Stellar Recruit',
      level: 1,
      exp: 0,
      nextLevelExp: 200
    };
    this.currentUser = user;
    localStorage.setItem('ag_mock_user', JSON.stringify(user));
    this.listeners.forEach(l => l(user));
    return { user };
  }

  async signUpWithEmail(email, password) {
    return this.signInWithEmail(email, password);
  }

  async signInWithGoogle() {
    await new Promise(r => setTimeout(r, 600));
    const user = {
      uid: 'google-simulated-999',
      email: 'galaxy.pilot@gmail.com',
      displayName: 'Major Tom',
      photoURL: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
      rank: 'Nebula Voyager',
      level: 3,
      exp: 340,
      nextLevelExp: 500
    };
    this.currentUser = user;
    localStorage.setItem('ag_mock_user', JSON.stringify(user));
    this.listeners.forEach(l => l(user));
    return { user };
  }

  async signOut() {
    this.currentUser = null;
    localStorage.removeItem('ag_mock_user');
    this.listeners.forEach(l => l(null));
  }
}

export const initFirebase = (config) => {
  if (config && config.apiKey) {
    try {
      if (getApps().length === 0) {
        const app = initializeApp(config);
        firebaseAuth = getAuth(app);
        console.log('[FIREBASE] Real Firebase Initialized.');
      } else {
        firebaseAuth = getAuth();
      }
      return firebaseAuth;
    } catch (e) {
      console.error('Firebase initialization failed, falling back to mock:', e);
      firebaseAuth = new MockAuth();
      return firebaseAuth;
    }
  } else {
    console.log('[FIREBASE] No config provided, initializing Mock Auth.');
    firebaseAuth = new MockAuth();
    return firebaseAuth;
  }
};

export const getFirebaseAuth = () => {
  if (!firebaseAuth) {
    firebaseAuth = new MockAuth();
  }
  return firebaseAuth;
};
