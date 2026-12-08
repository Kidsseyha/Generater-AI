import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const vocalAiFirebaseConfig = {
  apiKey: 'AIzaSyDkgXV6iVadeuYIkbCFqDXJMOjmy9dRSjI',
  authDomain: 'vocal-ai-1d7d4.firebaseapp.com',
  projectId: 'vocal-ai-1d7d4',
  storageBucket: 'vocal-ai-1d7d4.firebasestorage.app',
  messagingSenderId: '398263732189',
  appId: '1:398263732189:web:c084ed20c001d523e21834',
  measurementId: 'G-NW4NH2ZD5X',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const vocalAiApp = initializeApp(vocalAiFirebaseConfig, 'vocal-ai-1d7d4');

if (typeof window !== 'undefined') {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(vocalAiApp);
      }
    })
    .catch(() => {
      // ignore analytics init errors in restricted environments
    });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  minutesRemaining: number;
}

export async function signInWithGoogleAccount(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAuth(
  cb: (state: { authReady: boolean; user: User | null }) => void
): () => void {
  return onAuthStateChanged(auth, (user) => {
    cb({ authReady: true, user });
  });
}

export async function loadOrCreateUserProfile(
  user: User,
  fallbackMinutes = 14.5
): Promise<UserProfileRecord> {
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: user.uid,
        displayName:
          typeof data.displayName === 'string'
            ? data.displayName
            : (user.displayName || '').slice(0, 120),
        email:
          typeof data.email === 'string'
            ? data.email
            : (user.email || '').slice(0, 254),
        photoURL:
          typeof data.photoURL === 'string'
            ? data.photoURL
            : user.photoURL?.slice(0, 512),
        minutesRemaining:
          typeof data.minutesRemaining === 'number'
            ? data.minutesRemaining
            : fallbackMinutes,
      };
    }

    const clampedMinutes = Math.max(0, Math.min(10000, Number(fallbackMinutes.toFixed(2))));
    const payload = {
      uid: user.uid,
      displayName: (user.displayName || user.email || 'moni User').slice(0, 120),
      email: (user.email || '').slice(0, 254),
      ...(user.photoURL ? { photoURL: user.photoURL.slice(0, 512) } : {}),
      minutesRemaining: clampedMinutes,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(ref, payload);
    } catch (writeErr) {
      handleFirestoreError(writeErr, OperationType.CREATE, path);
    }

    return {
      uid: user.uid,
      displayName: payload.displayName,
      email: payload.email,
      photoURL: payload.photoURL,
      minutesRemaining: clampedMinutes,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveUserMinutes(
  uid: string,
  minutesRemaining: number
): Promise<void> {
  const path = `users/${uid}/private/profile`;
  const ref = doc(db, 'users', uid, 'private', 'profile');
  const clampedMinutes = Math.max(0, Math.min(10000, Number(minutesRemaining.toFixed(2))));

  try {
    await updateDoc(ref, {
      minutesRemaining: clampedMinutes,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
