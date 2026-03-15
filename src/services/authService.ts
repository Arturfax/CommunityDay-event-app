import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
  query,
  collection,
  where,
  getDocs,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { COLLECTIONS, DEMO_WHITELIST_EMAIL } from '../utils/constants';
import type { User, UserRole } from '../types';

// ─── Whitelist check ──────────────────────────────────────────────────────────

export async function checkWhitelist(email: string): Promise<boolean> {
  const normalizedEmail = email.toLowerCase().trim();

  if (normalizedEmail === DEMO_WHITELIST_EMAIL) {
    return true;
  }

  const q = query(
    collection(db, COLLECTIONS.WHITELIST),
    where('email', '==', normalizedEmail)
  );
  const snap = await getDocs(q);
  return !snap.empty;
}

// ─── Register ─────────────────────────────────────────────────────────────────

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  countryCode: string;
  countryName: string;
  company: string;
  position: string;
  interests: string[];
  allergies: string[];
  foodPreferences: string[];
  foodNotes: string;
}

export async function register(data: RegisterData): Promise<User> {
  const whitelisted = await checkWhitelist(data.email);
  if (!whitelisted) {
    throw new Error('Your email is not on the attendee whitelist.');
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    data.email.trim(),
    data.password
  );
  const uid = credential.user.uid;

  const newUser: Omit<User, 'createdAt' | 'updatedAt'> & {
    createdAt: ReturnType<typeof serverTimestamp>;
    updatedAt: ReturnType<typeof serverTimestamp>;
  } = {
    uid,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    email: data.email.toLowerCase().trim(),
    countryCode: data.countryCode,
    countryName: data.countryName,
    company: data.company.trim(),
    position: data.position.trim(),
    linkedinUrl: '',
    profileImageUrl: '',
    role: 'attendee' as UserRole,
    interests: data.interests,
    allergies: data.allergies,
    foodPreferences: data.foodPreferences,
    foodNotes: data.foodNotes.trim(),
    acceptingConnections: true,
    fcmToken: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, COLLECTIONS.USERS, uid), newUser);

  // Mark as registered in whitelist
  const wlQuery = query(
    collection(db, COLLECTIONS.WHITELIST),
    where('email', '==', data.email.toLowerCase().trim())
  );
  const wlSnap = await getDocs(wlQuery);
  if (!wlSnap.empty) {
    await updateDoc(wlSnap.docs[0].ref, { registered: true });
  }

  return { ...newUser, createdAt: new Date(), updatedAt: new Date() };
}

// ─── Login ────────────────────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logout(): Promise<void> {
  await signOut(auth);
}

// ─── Get current user data ────────────────────────────────────────────────────

export async function fetchCurrentUser(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.USERS, uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    ...data,
    createdAt: data.createdAt?.toDate() ?? new Date(),
    updatedAt: data.updatedAt?.toDate() ?? new Date(),
  } as User;
}

// ─── Update profile ───────────────────────────────────────────────────────────

export async function updateProfile(
  uid: string,
  updates: Partial<Omit<User, 'uid' | 'email' | 'role' | 'createdAt'>>
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.USERS, uid), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

// ─── Change password ──────────────────────────────────────────────────────────

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('You are not signed in.');

  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}
