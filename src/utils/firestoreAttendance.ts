import { updateProfile, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { AttendanceRecord, LeaveCategory } from '../types/attendance';
import { sanitizePhotoURL } from './firestoreProfiles';

export interface UserProfileData {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  profileCompleted: boolean;
}

const VALID_LEAVE_CATEGORIES: LeaveCategory[] = [
  'sick',
  'personal',
  'annual',
  'holiday',
  'other',
];

function sanitizeNote(note: string): string {
  return note.trim().slice(0, 500);
}

function normalizeTimeOrNull(val: string | null): string | null {
  if (!val || !/^[0-2][0-9]:[0-5][0-9]$/.test(val)) return null;
  return val;
}

function normalizeLeaveCategory(val: string | null): LeaveCategory | null {
  if (!val) return null;
  return VALID_LEAVE_CATEGORIES.includes(val as LeaveCategory)
    ? (val as LeaveCategory)
    : 'other';
}

export async function ensureUserProfile(user: User): Promise<UserProfileData> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const safeEmail = (user.email || 'user@example.com').slice(0, 254);
  const safeGoogleName = (user.displayName || '').trim().slice(0, 120);
  const safePhotoURL = sanitizePhotoURL(user.photoURL);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: safeEmail,
        displayName: safeGoogleName,
        photoURL: safePhotoURL,
        profileCompleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        uid: user.uid,
        email: safeEmail,
        displayName: safeGoogleName,
        photoURL: safePhotoURL,
        profileCompleted: false,
      };
    }

    const existing = snap.data();
    const storedName =
      typeof existing.displayName === 'string'
        ? existing.displayName.trim().slice(0, 120)
        : '';
    const isCompleted = existing.profileCompleted === true && storedName.length >= 2;
    const effectiveName = storedName || safeGoogleName;

    const hasStoredPhotoField = typeof existing.photoURL === 'string';
    const storedPhotoURL = hasStoredPhotoField
      ? sanitizePhotoURL(existing.photoURL)
      : '';
    const effectivePhotoURL = hasStoredPhotoField
      ? storedPhotoURL === '' && isCompleted
        ? ''
        : storedPhotoURL || safePhotoURL
      : safePhotoURL;

    const updatePayload: Record<string, unknown> = {
      email: safeEmail,
      displayName: effectiveName,
      photoURL: effectivePhotoURL,
      profileCompleted: isCompleted,
      updatedAt: serverTimestamp(),
    };

    // Safely strip legacy RBAC fields from brownfield user documents
    if ('role' in existing) updatePayload.role = deleteField();
    if ('activatedKeyCode' in existing) updatePayload.activatedKeyCode = deleteField();
    if ('positionTitle' in existing) updatePayload.positionTitle = deleteField();

    await updateDoc(userRef, updatePayload);

    return {
      uid: user.uid,
      email: safeEmail,
      displayName: effectiveName,
      photoURL: effectivePhotoURL,
      profileCompleted: isCompleted,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function updateUserRealName(user: User, realName: string): Promise<string> {
  const cleanName = realName.trim().slice(0, 120);
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  try {
    const snap = await getDoc(userRef);
    const updatePayload: Record<string, unknown> = {
      displayName: cleanName,
      profileCompleted: true,
      updatedAt: serverTimestamp(),
    };

    if (snap.exists()) {
      const existing = snap.data();
      if ('role' in existing) updatePayload.role = deleteField();
      if ('activatedKeyCode' in existing) updatePayload.activatedKeyCode = deleteField();
      if ('positionTitle' in existing) updatePayload.positionTitle = deleteField();
    }

    await updateDoc(userRef, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }

  try {
    await updateProfile(user, { displayName: cleanName });
  } catch {
    // Firestore profile is primary source of truth; ignore Auth profile sync edge errors
  }

  return cleanName;
}

export function subscribeUserAttendance(
  uid: string,
  onData: (records: AttendanceRecord[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = `users/${uid}/attendance`;
  const q = query(collection(db, 'users', uid, 'attendance'), where('uid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: AttendanceRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (
          typeof data.date === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(data.date) &&
          (data.type === 'work' || data.type === 'leave')
        ) {
          const updatedAtValue =
            data.updatedAt && typeof data.updatedAt.toDate === 'function'
              ? data.updatedAt.toDate().toISOString()
              : new Date().toISOString();

          list.push({
            date: data.date,
            type: data.type,
            checkIn: data.type === 'work' ? normalizeTimeOrNull(data.checkIn) : null,
            breakOut: data.type === 'work' ? normalizeTimeOrNull(data.breakOut) : null,
            breakIn: data.type === 'work' ? normalizeTimeOrNull(data.breakIn) : null,
            checkOut: data.type === 'work' ? normalizeTimeOrNull(data.checkOut) : null,
            leaveCategory:
              data.type === 'leave'
                ? normalizeLeaveCategory(data.leaveCategory)
                : null,
            note: typeof data.note === 'string' ? data.note : '',
            updatedAt: updatedAtValue,
          });
        }
      });
      list.sort((a, b) => b.date.localeCompare(a.date));
      onData(list);
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveUserAttendanceRecord(
  uid: string,
  record: AttendanceRecord,
  existsInCloud: boolean
): Promise<void> {
  const path = `users/${uid}/attendance/${record.date}`;
  const docRef = doc(db, 'users', uid, 'attendance', record.date);

  const isWork = record.type === 'work';
  const payloadFields = {
    type: record.type,
    checkIn: isWork ? normalizeTimeOrNull(record.checkIn) : null,
    breakOut: isWork ? normalizeTimeOrNull(record.breakOut ?? null) : null,
    breakIn: isWork ? normalizeTimeOrNull(record.breakIn ?? null) : null,
    checkOut: isWork ? normalizeTimeOrNull(record.checkOut) : null,
    leaveCategory: !isWork
      ? normalizeLeaveCategory(record.leaveCategory) ?? 'personal'
      : null,
    note: sanitizeNote(record.note || ''),
  };

  try {
    if (existsInCloud) {
      await updateDoc(docRef, {
        ...payloadFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        uid,
        date: record.date,
        ...payloadFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsInCloud ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteUserAttendanceRecord(
  uid: string,
  date: string
): Promise<void> {
  const path = `users/${uid}/attendance/${date}`;
  const docRef = doc(db, 'users', uid, 'attendance', date);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
