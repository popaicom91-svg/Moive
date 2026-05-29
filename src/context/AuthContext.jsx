import React, { createContext, useContext, useState, useEffect } from 'react';
import { getFirebaseAuth } from '../services/firebase';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(undefined); // undefined = loading
  const auth = getFirebaseAuth();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });
    return unsubscribe;
  }, []);

  const signIn = async (email, password) => {
    return auth.signInWithEmail(email, password);
  };

  const signUp = async (email, password) => {
    return auth.signUpWithEmail(email, password);
  };

  const signInWithGoogle = async () => {
    return auth.signInWithGoogle();
  };

  const signOut = async () => {
    return auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ currentUser, signIn, signUp, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
