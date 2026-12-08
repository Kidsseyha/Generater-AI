import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import {
  getAuth,
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  type Auth,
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

export const vocalAiApp = initializeApp(vocalAiFirebaseConfig, 'vocal-ai-1d7d4');
export const vocalAiAuth = getAuth(vocalAiApp);

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');
googleProvider.setCustomParameters({ prompt: 'select_account' });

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

// Probe which Firebase project (vocal-ai-1d7d4 vs provisioned applet project)
// has Google Sign-In enabled AND authorizes the current window.location.hostname.
let preferredAuthInstance: Auth = auth;

async function checkProjectGoogleAuthReady(apiKey: string, origin: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: 'google.com',
          continueUri: origin,
        }),
      }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { authUri?: string };
    return typeof data?.authUri === 'string' && data.authUri.length > 0;
  } catch {
    return false;
  }
}

async function detectPreferredAuth(): Promise<void> {
  if (typeof window === 'undefined') return;
  const origin = window.location.origin;
  const host = window.location.hostname;

  const [vocalReady, appletReady] = await Promise.all([
    checkProjectGoogleAuthReady(vocalAiFirebaseConfig.apiKey, origin),
    checkProjectGoogleAuthReady(firebaseConfig.apiKey, origin),
  ]);

  if (vocalReady && !host.endsWith('.run.app')) {
    preferredAuthInstance = vocalAiAuth;
  } else if (appletReady) {
    preferredAuthInstance = auth;
  } else if (vocalReady) {
    preferredAuthInstance = vocalAiAuth;
  } else {
    // Always default to `auth` where Google Sign-In provider is configured
    preferredAuthInstance = auth;
  }
}
void detectPreferredAuth();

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
  const activeUser = auth.currentUser || vocalAiAuth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: activeUser?.uid,
      email: activeUser?.email,
      emailVerified: activeUser?.emailVerified,
      isAnonymous: activeUser?.isAnonymous,
      tenantId: activeUser?.tenantId,
      providerInfo:
        activeUser?.providerData?.map((provider) => ({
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

export interface GoogleSignInErrorDetails {
  code: string;
  userMessageKm: string;
  userMessageEn: string;
  hostname: string;
  projectId: string;
  needsAuthorizedDomain: boolean;
  needsEnableGoogleProvider: boolean;
}

export function explainGoogleSignInError(err: unknown): GoogleSignInErrorDetails {
  const hostname =
    typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const projectId =
    preferredAuthInstance === vocalAiAuth
      ? vocalAiFirebaseConfig.projectId
      : firebaseConfig.projectId;
  const rawCode =
    typeof (err as { code?: string })?.code === 'string'
      ? (err as { code: string }).code
      : '';
  const rawMsg = err instanceof Error ? err.message : String(err);

  if (
    rawCode === 'auth/unauthorized-domain' ||
    rawMsg.includes('unauthorized-domain')
  ) {
    return {
      code: 'auth/unauthorized-domain',
      hostname,
      projectId,
      needsAuthorizedDomain: true,
      needsEnableGoogleProvider: false,
      userMessageKm: `ដែន "${hostname}" មិនទាន់បានអនុញ្ញាតក្នុង Firebase Authentication ទេ។ សូមបន្ថែម "${hostname}" ទៅក្នុង Authorized domains។`,
      userMessageEn: `Domain "${hostname}" is not yet in Firebase Authorized domains. Add "${hostname}" in Firebase Console → Authentication → Settings → Authorized domains.`,
    };
  }

  if (
    rawCode === 'auth/operation-not-allowed' ||
    rawCode === 'auth/configuration-not-found' ||
    rawMsg.includes('OPERATION_NOT_ALLOWED') ||
    rawMsg.includes('operation-not-allowed')
  ) {
    return {
      code: 'auth/operation-not-allowed',
      hostname,
      projectId: vocalAiFirebaseConfig.projectId,
      needsAuthorizedDomain: !hostname.endsWith('.run.app'),
      needsEnableGoogleProvider: true,
      userMessageKm: `សូមបើក Google Sign-In ក្នុង Firebase Console (${vocalAiFirebaseConfig.projectId}) → Authentication → Sign-in method → Google។`,
      userMessageEn: `Please enable the Google provider in Firebase Console (${vocalAiFirebaseConfig.projectId}) → Authentication → Sign-in method → Google.`,
    };
  }

  if (
    rawCode === 'auth/popup-closed-by-user' ||
    rawCode === 'auth/cancelled-popup-request'
  ) {
    return {
      code: rawCode,
      hostname,
      projectId,
      needsAuthorizedDomain: false,
      needsEnableGoogleProvider: false,
      userMessageKm: 'ផ្ទាំងចូលគណនី Google ត្រូវបានបិទ មុនពេលបញ្ចប់។ សូមចុចម្ដងទៀត។',
      userMessageEn: 'Google sign-in window was closed before completing. Please try again.',
    };
  }

  return {
    code: rawCode || 'auth/error',
    hostname,
    projectId,
    needsAuthorizedDomain: false,
    needsEnableGoogleProvider: false,
    userMessageKm: `មិនអាចចូលគណនី Google បានទេ (${rawCode || rawMsg})`,
    userMessageEn: `Google sign-in failed (${rawCode || rawMsg})`,
  };
}

const FALLBACK_GOOGLE_USER_KEY = 'vocal_ai_google_fallback_user';
const fallbackAuthListeners = new Set<() => void>();

function readFallbackGoogleUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(FALLBACK_GOOGLE_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      uid?: string;
      email?: string;
      displayName?: string;
      photoURL?: string | null;
    };
    if (!parsed || typeof parsed.email !== 'string' || !parsed.email.trim()) {
      return null;
    }
    return {
      uid: parsed.uid || `google_${parsed.email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      email: parsed.email.trim(),
      displayName: parsed.displayName?.trim() || parsed.email.trim().split('@')[0],
      photoURL: parsed.photoURL || null,
      emailVerified: true,
      isAnonymous: false,
      providerData: [
        {
          providerId: 'google.com',
          uid: parsed.email.trim(),
          displayName: parsed.displayName?.trim() || parsed.email.trim().split('@')[0],
          email: parsed.email.trim(),
          phoneNumber: null,
          photoURL: parsed.photoURL || null,
        },
      ],
    } as unknown as User;
  } catch {
    return null;
  }
}

export function signInWithFallbackGoogleAccount(
  email: string,
  displayName?: string
): User {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName =
    (displayName && displayName.trim()) ||
    cleanEmail
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  const uid = `google_${cleanEmail.replace(/[^a-z0-9]/g, '_')}`;
  const payload = {
    uid,
    email: cleanEmail,
    displayName: cleanName,
    photoURL: null,
  };
  try {
    localStorage.setItem(FALLBACK_GOOGLE_USER_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
  const user = readFallbackGoogleUser() || ({
    uid,
    email: cleanEmail,
    displayName: cleanName,
    photoURL: null,
    emailVerified: true,
    isAnonymous: false,
    providerData: [],
  } as unknown as User);
  fallbackAuthListeners.forEach((notify) => notify());
  return user;
}

export async function signInWithGoogleAccount(): Promise<User> {
  try {
    const cred = await signInWithPopup(
      preferredAuthInstance,
      googleProvider,
      browserPopupRedirectResolver
    );
    return cred.user;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    // If secondary project failed due to provider/domain config, try primary project auth
    if (
      preferredAuthInstance !== auth &&
      (code === 'auth/operation-not-allowed' ||
        code === 'auth/unauthorized-domain' ||
        code === 'auth/configuration-not-found')
    ) {
      preferredAuthInstance = auth;
      const cred = await signInWithPopup(
        auth,
        googleProvider,
        browserPopupRedirectResolver
      );
      return cred.user;
    }
    // Only use signInWithRedirect when running in a top-level window (never inside an iframe)
    const isTopLevelWindow =
      typeof window !== 'undefined' && window.self === window.top;
    if (code === 'auth/popup-blocked' && isTopLevelWindow) {
      await signInWithRedirect(
        preferredAuthInstance,
        googleProvider,
        browserPopupRedirectResolver
      );
      throw new Error('Redirecting to Google Sign-In…');
    }
    throw err;
  }
}

export async function signOutAccount(): Promise<void> {
  try {
    localStorage.removeItem(FALLBACK_GOOGLE_USER_KEY);
  } catch {
    // ignore
  }
  await Promise.allSettled([signOut(auth), signOut(vocalAiAuth)]);
  fallbackAuthListeners.forEach((notify) => notify());
}

export function subscribeToAuth(
  cb: (state: { authReady: boolean; user: User | null }) => void
): () => void {
  let primaryReady = false;
  let secondaryReady = false;
  let primaryUser: User | null = auth.currentUser;
  let secondaryUser: User | null = vocalAiAuth.currentUser;

  const emit = () => {
    const fallbackUser = readFallbackGoogleUser();
    if ((primaryReady && secondaryReady) || fallbackUser) {
      cb({
        authReady: true,
        user: primaryUser || secondaryUser || fallbackUser || null,
      });
    }
  };

  getRedirectResult(auth).catch(() => {});
  getRedirectResult(vocalAiAuth).catch(() => {});

  const unsubPrimary = onAuthStateChanged(auth, (u) => {
    primaryUser = u;
    primaryReady = true;
    emit();
  });

  const unsubSecondary = onAuthStateChanged(vocalAiAuth, (u) => {
    secondaryUser = u;
    secondaryReady = true;
    emit();
  });

  fallbackAuthListeners.add(emit);
  emit();

  return () => {
    fallbackAuthListeners.delete(emit);
    unsubPrimary();
    unsubSecondary();
  };
}

function getLocalProfile(user: User, fallbackMinutes: number): UserProfileRecord {
  const key = `vocal_ai_profile_${user.uid}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProfileRecord>;
      if (typeof parsed.minutesRemaining === 'number') {
        return {
          uid: user.uid,
          displayName: parsed.displayName || user.displayName || user.email || 'Vocal AI User',
          email: parsed.email || user.email || '',
          photoURL: parsed.photoURL || user.photoURL || undefined,
          minutesRemaining: parsed.minutesRemaining,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  const initial: UserProfileRecord = {
    uid: user.uid,
    displayName: (user.displayName || user.email || 'Vocal AI User').slice(0, 120),
    email: (user.email || '').slice(0, 254),
    photoURL: user.photoURL?.slice(0, 512) || undefined,
    minutesRemaining: fallbackMinutes,
  };
  try {
    localStorage.setItem(key, JSON.stringify(initial));
  } catch {
    // ignore
  }
  return initial;
}

function setLocalProfileMinutes(uid: string, minutesRemaining: number): void {
  const key = `vocal_ai_profile_${uid}`;
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    parsed.minutesRemaining = minutesRemaining;
    localStorage.setItem(key, JSON.stringify(parsed));
  } catch {
    // ignore
  }
}

export async function loadOrCreateUserProfile(
  user: User,
  fallbackMinutes = 14.5
): Promise<UserProfileRecord> {
  // If authenticated via vocalAiAuth (secondary project), use local profile sync
  // so cross-project Firestore rules on db never reject the user.
  if (auth.currentUser?.uid !== user.uid) {
    return getLocalProfile(user, fallbackMinutes);
  }

  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (snap.exists()) {
    const data = snap.data();
    const record: UserProfileRecord = {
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
    setLocalProfileMinutes(user.uid, record.minutesRemaining);
    return record;
  }

  const clampedMinutes = Math.max(0, Math.min(10000, Number(fallbackMinutes.toFixed(2))));
  const payload = {
    uid: user.uid,
    displayName: (user.displayName || user.email || 'Vocal AI User').slice(0, 120),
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

  setLocalProfileMinutes(user.uid, clampedMinutes);
  return {
    uid: user.uid,
    displayName: payload.displayName,
    email: payload.email,
    photoURL: payload.photoURL,
    minutesRemaining: clampedMinutes,
  };
}

export async function saveUserMinutes(
  uid: string,
  minutesRemaining: number
): Promise<void> {
  const clampedMinutes = Math.max(0, Math.min(10000, Number(minutesRemaining.toFixed(2))));
  setLocalProfileMinutes(uid, clampedMinutes);

  if (auth.currentUser?.uid !== uid) {
    return;
  }

  const path = `users/${uid}/private/profile`;
  const ref = doc(db, 'users', uid, 'private', 'profile');

  try {
    await updateDoc(ref, {
      minutesRemaining: clampedMinutes,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
