import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  OperationType,
  handleFirestoreError,
  testFirestoreConnection,
} from '../lib/firebase';

export interface ActivePatient {
  uid: string;
  displayName: string;
  email: string;
  emailVerified: boolean;
  photoURL?: string | null;
  isDemo: boolean;
}

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  patient: ActivePatient | null;
  isDemoMode: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<{ needsVerification: boolean }>;
  resetPassword: (email: string) => Promise<void>;
  enterDemoMode: (name?: string) => void;
  signOut: () => Promise<void>;
  canWriteFirestore: boolean;
}

const DEMO_STORAGE_KEY = 'doctorji_demo_patient';

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [demoPatient, setDemoPatient] = useState<ActivePatient | null>(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as ActivePatient;
    } catch {
      // ignore storage errors
    }
    return null;
  });

  useEffect(() => {
    testFirestoreConnection();
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setDemoPatient(null);
        try {
          localStorage.removeItem(DEMO_STORAGE_KEY);
        } catch {
          // ignore
        }
        if (user.emailVerified) {
          const profileRef = doc(db, 'users', user.uid);
          try {
            const snap = await getDoc(profileRef);
            if (!snap.exists()) {
              await setDoc(profileRef, {
                ownerId: user.uid,
                displayName: (user.displayName || user.email?.split('@')[0] || 'Patient').slice(0, 100),
                email: (user.email || '').slice(0, 200),
                phone: '',
                preferredLanguage: 'en',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
          }
        }
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const registerWithEmail = useCallback(async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const trimmedName = name.trim().slice(0, 100);
    if (trimmedName) {
      await updateProfile(cred.user, { displayName: trimmedName });
    }
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // non-fatal
    }
    return { needsVerification: !cred.user.emailVerified };
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const enterDemoMode = useCallback((name?: string) => {
    const demo: ActivePatient = {
      uid: 'demo-patient',
      displayName: (name?.trim() || 'Guest Patient').slice(0, 100),
      email: 'demo.patient@example.com',
      emailVerified: false,
      isDemo: true,
    };
    setDemoPatient(demo);
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demo));
    } catch {
      // ignore
    }
  }, []);

  const signOut = useCallback(async () => {
    if (firebaseUser) {
      await firebaseSignOut(auth);
    }
    setDemoPatient(null);
    try {
      localStorage.removeItem(DEMO_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [firebaseUser]);

  const patient: ActivePatient | null = firebaseUser
    ? {
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Patient',
        email: firebaseUser.email || '',
        emailVerified: firebaseUser.emailVerified,
        photoURL: firebaseUser.photoURL,
        isDemo: false,
      }
    : demoPatient;

  const canWriteFirestore = Boolean(firebaseUser && firebaseUser.emailVerified);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        patient,
        isDemoMode: Boolean(demoPatient && !firebaseUser),
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        resetPassword,
        enterDemoMode,
        signOut,
        canWriteFirestore,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
