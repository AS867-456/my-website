import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  writeBatch,
  setDoc,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { BookingEnquiry, Theme, GalleryItem, HeroSettings } from '../types';
import { INITIAL_THEMES_CATALOG, DEFAULT_HERO_SETTINGS } from './constants';


// 1. Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// 2. Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// 3. Initialize Firestore with specific databaseId if configured
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Known Admin Emails & Default Master Key
export const PRIMARY_ADMIN_EMAIL = 'sumitkumat12346@gmail.com';
export const ADMIN_EMAILS: string[] = [
  'sumitkumat12346@gmail.com',
  'spdecorbarnala@gmail.com',
  'admin@spdecor.com',
];

export const MASTER_ADMIN_PASSCODE = 'spdecor2024';

/**
 * Check if an email address belongs to an authorized SP Decor administrator
 */
export async function isAuthorizedAdminEmail(email?: string | null): Promise<boolean> {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (ADMIN_EMAILS.some((admin) => admin.toLowerCase() === normalized)) {
    return true;
  }
  try {
    const adminDoc = await getDoc(doc(db, 'admins', normalized));
    if (adminDoc.exists() && adminDoc.data()?.active !== false) {
      return true;
    }
  } catch (err) {
    console.warn('Could not query admin collection:', err);
  }
  return false;
}

/**
 * Synchronous local check for known admin emails
 */
export function isKnownAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return ADMIN_EMAILS.some((admin) => admin.toLowerCase() === normalized);
}

/**
 * Securely verify Master Passcode against configured key and custom Firestore setting
 */
export async function verifyMasterPasscode(enteredPasscode: string): Promise<boolean> {
  if (!enteredPasscode) return false;
  const cleanPasscode = enteredPasscode.trim();

  // Check default master passcode
  if (cleanPasscode === MASTER_ADMIN_PASSCODE) {
    return true;
  }

  // Check custom passcode in Firestore if configured
  try {
    const settingDoc = await getDoc(doc(db, 'site_settings', 'admin_security'));
    if (settingDoc.exists()) {
      const customCode = settingDoc.data()?.customPasscode;
      if (customCode && typeof customCode === 'string' && cleanPasscode === customCode.trim()) {
        return true;
      }
    }
  } catch (err) {
    console.warn('Error checking custom admin passcode:', err);
  }

  return false;
}

/**
 * Sign in with Google (Gmail)
 */
export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

/**
 * Sign in with Email and Password
 */
export async function signInWithEmail(email: string, pass: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), pass);
  return result.user;
}

/**
 * Create user with Email and Password
 */
export async function signUpWithEmail(email: string, pass: string): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), pass);
  return result.user;
}

/**
 * Send password reset email
 */
export async function sendResetEmail(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

/**
 * Sign out of Firebase Auth
 */
export async function logOut(): Promise<void> {
  await signOut(auth);
}

/**
 * Subscribe to Auth state changes
 */
export function onAuthChange(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}

const THEMES_COLLECTION = 'themes';
const ENQUIRIES_COLLECTION = 'enquiries';
const GALLERY_COLLECTION = 'gallery';


/**
 * Seed initial themes into Firestore if collection is empty
 */
export async function seedInitialThemesIfEmpty(): Promise<{ seeded: boolean; count: number }> {
  try {
    const themesCol = collection(db, THEMES_COLLECTION);
    const snapshot = await getDocs(themesCol);

    if (snapshot.empty) {
      console.log('Themes collection is empty. Seeding initial SP Decor theme catalog...');
      const batch = writeBatch(db);
      const now = Date.now();

      INITIAL_THEMES_CATALOG.forEach((themeData) => {
        const newDocRef = doc(themesCol);
        batch.set(newDocRef, {
          ...themeData,
          createdAt: now,
          updatedAt: now,
        });
      });

      await batch.commit();
      console.log(`Successfully seeded ${INITIAL_THEMES_CATALOG.length} themes.`);
      return { seeded: true, count: INITIAL_THEMES_CATALOG.length };
    }

    return { seeded: false, count: snapshot.size };
  } catch (error) {
    console.error('Error checking/seeding themes in Firestore:', error);
    return { seeded: false, count: 0 };
  }
}

/**
 * Subscribe to themes in real-time.
 * If publishedOnly is true, only returns published == true.
 */
export function subscribeToThemes(
  callback: (themes: Theme[]) => void,
  publishedOnly: boolean = true
): Unsubscribe {
  const themesCol = collection(db, THEMES_COLLECTION);

  const q = publishedOnly
    ? query(themesCol, where('published', '==', true))
    : themesCol;

  return onSnapshot(
    q,
    (snapshot) => {
      const themes: Theme[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Omit<Theme, 'id'>;
        themes.push({
          id: docSnap.id,
          ...data,
        });
      });

      // Default sorting: Featured first, then newest updated/created
      themes.sort((a, b) => {
        const aTime = a.updatedAt || a.createdAt || 0;
        const bTime = b.updatedAt || b.createdAt || 0;
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return bTime - aTime;
      });

      callback(themes);
    },
    (error) => {
      console.error('Firestore onSnapshot error for themes:', error);
    }
  );
}

/**
 * Fetch all published themes once
 */
export async function getPublishedThemes(): Promise<Theme[]> {
  try {
    const themesCol = collection(db, THEMES_COLLECTION);
    const q = query(themesCol, where('published', '==', true));
    const snapshot = await getDocs(q);

    const themes: Theme[] = [];
    snapshot.forEach((docSnap) => {
      themes.push({
        id: docSnap.id,
        ...(docSnap.data() as Omit<Theme, 'id'>),
      });
    });

    return themes;
  } catch (error) {
    console.error('Failed to get published themes:', error);
    return [];
  }
}

/**
 * Fetch a single theme by document ID
 */
export async function getThemeById(id: string): Promise<Theme | null> {
  try {
    const docRef = doc(db, THEMES_COLLECTION, id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;

    return {
      id: snap.id,
      ...(snap.data() as Omit<Theme, 'id'>),
    };
  } catch (error) {
    console.error(`Failed to get theme with id ${id}:`, error);
    return null;
  }
}

/**
 * Strip undefined properties from an object recursively before sending to Firestore
 */
function cleanFirestoreObject<T extends Record<string, any>>(obj: T): Record<string, any> {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) {
      continue;
    }
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      cleaned[key] = cleanFirestoreObject(value);
    } else if (Array.isArray(value)) {
      cleaned[key] = value.filter((item) => item !== undefined);
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

/**
 * Add a new theme document to Firestore
 */
export async function addThemeToFirestore(
  themeData: Omit<Theme, 'id'>
): Promise<string> {
  const themesCol = collection(db, THEMES_COLLECTION);
  const now = Date.now();
  const sanitized = cleanFirestoreObject({
    ...themeData,
    createdAt: now,
    updatedAt: now,
  });
  const docRef = await addDoc(themesCol, sanitized);
  return docRef.id;
}

/**
 * Update an existing theme in Firestore
 */
export async function updateThemeInFirestore(
  id: string,
  updates: Partial<Omit<Theme, 'id'>>
): Promise<void> {
  const docRef = doc(db, THEMES_COLLECTION, id);
  const sanitized = cleanFirestoreObject({
    ...updates,
    updatedAt: Date.now(),
  });
  await updateDoc(docRef, sanitized);
}

/**
 * Delete a theme document from Firestore
 */
export async function deleteThemeFromFirestore(id: string): Promise<void> {
  const docRef = doc(db, THEMES_COLLECTION, id);
  await deleteDoc(docRef);
}

/**
 * Submit a customer booking/enquiry to Firestore
 */
export async function submitBookingEnquiry(
  enquiry: Omit<BookingEnquiry, 'id' | 'createdAt' | 'status'>
): Promise<string> {
  const enquiriesCol = collection(db, ENQUIRIES_COLLECTION);
  const docRef = await addDoc(enquiriesCol, {
    ...enquiry,
    status: 'new',
    createdAt: Date.now(),
  });
  return docRef.id;
}

/**
 * Subscribe to customer enquiries (for Admin)
 */
export function subscribeToEnquiries(
  callback: (enquiries: BookingEnquiry[]) => void
): Unsubscribe {
  const enquiriesCol = collection(db, ENQUIRIES_COLLECTION);
  const q = query(enquiriesCol, orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: BookingEnquiry[] = [];
      snapshot.forEach((docSnap) => {
        list.push({
          id: docSnap.id,
          ...(docSnap.data() as Omit<BookingEnquiry, 'id'>),
        });
      });
      callback(list);
    },
    (error) => {
      console.error('Firestore enquiries onSnapshot error:', error);
    }
  );
}

/**
 * Update enquiry status in Firestore
 */
export async function updateEnquiryStatus(
  id: string,
  status: BookingEnquiry['status']
): Promise<void> {
  const docRef = doc(db, ENQUIRIES_COLLECTION, id);
  await updateDoc(docRef, { status });
}

/**
 * Subscribe to gallery items in real-time
 */
export function subscribeToGallery(
  callback: (items: GalleryItem[]) => void
): Unsubscribe {
  const galleryCol = collection(db, GALLERY_COLLECTION);
  const q = query(galleryCol, orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: GalleryItem[] = [];
      snapshot.forEach((docSnap) => {
        items.push({
          id: docSnap.id,
          ...(docSnap.data() as Omit<GalleryItem, 'id'>),
        });
      });
      callback(items);
    },
    (error) => {
      console.error('Firestore gallery onSnapshot error:', error);
    }
  );
}

/**
 * Add a new gallery photo to Firestore
 */
export async function addGalleryItemToFirestore(
  item: Omit<GalleryItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const galleryCol = collection(db, GALLERY_COLLECTION);
  const now = Date.now();
  const sanitized = cleanFirestoreObject({
    ...item,
    createdAt: now,
    updatedAt: now,
  });
  const docRef = await addDoc(galleryCol, sanitized);
  return docRef.id;
}

/**
 * Batch add multiple gallery photos to Firestore
 */
export async function addBatchGalleryItemsToFirestore(
  items: Omit<GalleryItem, 'id' | 'createdAt' | 'updatedAt'>[]
): Promise<void> {
  if (!items.length) return;
  const galleryCol = collection(db, GALLERY_COLLECTION);
  const batch = writeBatch(db);
  const now = Date.now();

  items.forEach((item, idx) => {
    const docRef = doc(galleryCol);
    const sanitized = cleanFirestoreObject({
      ...item,
      createdAt: now - idx, // stagger timestamps slightly to preserve order
      updatedAt: now - idx,
    });
    batch.set(docRef, sanitized);
  });

  await batch.commit();
}

/**
 * Update an existing gallery photo
 */
export async function updateGalleryItemInFirestore(
  id: string,
  updates: Partial<Omit<GalleryItem, 'id'>>
): Promise<void> {
  const docRef = doc(db, GALLERY_COLLECTION, id);
  const sanitized = cleanFirestoreObject({
    ...updates,
    updatedAt: Date.now(),
  });
  await updateDoc(docRef, sanitized);
}

/**
 * Delete a gallery photo
 */
export async function deleteGalleryItemFromFirestore(id: string): Promise<void> {
  const docRef = doc(db, GALLERY_COLLECTION, id);
  await deleteDoc(docRef);
}

// ----------------------------------------------------
// 7. HERO MEDIA / SITE SETTINGS
// ----------------------------------------------------
export const SETTINGS_COLLECTION = 'site_settings';
export const HERO_SETTINGS_DOC = 'hero_media';

/**
 * Subscribe to Hero Media Settings with fallback to default
 */
export function subscribeToHeroSettings(
  callback: (settings: HeroSettings) => void
): Unsubscribe {
  const docRef = doc(db, SETTINGS_COLLECTION, HERO_SETTINGS_DOC);
  return onSnapshot(
    docRef,
    (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as HeroSettings;
        callback({
          ...DEFAULT_HERO_SETTINGS,
          ...data,
        });
      } else {
        callback(DEFAULT_HERO_SETTINGS);
      }
    },
    (error) => {
      console.warn('Hero settings snapshot error, using default:', error);
      callback(DEFAULT_HERO_SETTINGS);
    }
  );
}

/**
 * Save / update Hero Media settings in Firestore
 */
export async function saveHeroSettingsToFirestore(
  settings: Partial<HeroSettings>
): Promise<void> {
  const docRef = doc(db, SETTINGS_COLLECTION, HERO_SETTINGS_DOC);
  const sanitized = cleanFirestoreObject({
    ...settings,
    updatedAt: Date.now(),
  });
  await setDoc(docRef, sanitized, { merge: true });
}

