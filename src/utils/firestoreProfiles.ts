import { updateProfile, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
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
import type {
  CustomProfileUpdateInput,
  ProfileAccentTheme,
  ProfileAvatarFrame,
  ProfileAvatarSticker,
  ProfilePresenceStatus,
  PublicProfile,
} from '../types/profile';
import { DEFAULT_PUBLIC_USER_AVATAR_URL } from './creator';

const STANDARD_THEMES: ProfileAccentTheme[] = [
  'blue',
  'emerald',
  'indigo',
  'rose',
  'amber',
];
const ALL_THEMES: ProfileAccentTheme[] = [...STANDARD_THEMES, 'gold'];

const STANDARD_FRAMES: ProfileAvatarFrame[] = [
  'classic',
  'ocean',
  'emerald',
  'royal',
];
const ALL_FRAMES: ProfileAvatarFrame[] = [...STANDARD_FRAMES, 'creator_aurora'];

const STANDARD_STICKERS: ProfileAvatarSticker[] = [
  'none',
  'spark',
  'leaf',
  'star',
  'briefcase',
];
const ALL_STICKERS: ProfileAvatarSticker[] = [...STANDARD_STICKERS, 'crown'];

const PRESENCE_STATUSES: ProfilePresenceStatus[] = ['online', 'busy', 'away'];

export const ONLINE_THRESHOLD_MS = 5 * 60 * 1000;

export const MAX_OWNER_PHOTO_URL_LENGTH = 131_072;

export function sanitizePhotoURL(raw: string | null | undefined): string {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed.length > MAX_OWNER_PHOTO_URL_LENGTH) return '';
  if (trimmed.length <= 512 && /^https?:\/\/.+$/i.test(trimmed)) return trimmed;
  if (trimmed.length <= 512 && /^\/assets\/aistudio\/[a-zA-Z0-9_\-.]+$/.test(trimmed)) {
    return trimmed;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function normalizeTheme(
  val: unknown,
  allowCreator: boolean,
  fallback: ProfileAccentTheme
): ProfileAccentTheme {
  if (typeof val === 'string') {
    if (allowCreator && ALL_THEMES.includes(val as ProfileAccentTheme)) {
      return val as ProfileAccentTheme;
    }
    if (STANDARD_THEMES.includes(val as ProfileAccentTheme)) {
      return val as ProfileAccentTheme;
    }
  }
  return fallback;
}

function normalizeFrame(
  val: unknown,
  allowCreator: boolean,
  fallback: ProfileAvatarFrame
): ProfileAvatarFrame {
  if (typeof val === 'string') {
    if (allowCreator && ALL_FRAMES.includes(val as ProfileAvatarFrame)) {
      return val as ProfileAvatarFrame;
    }
    if (STANDARD_FRAMES.includes(val as ProfileAvatarFrame)) {
      return val as ProfileAvatarFrame;
    }
  }
  return fallback;
}

function normalizeSticker(
  val: unknown,
  allowCreator: boolean,
  fallback: ProfileAvatarSticker
): ProfileAvatarSticker {
  if (typeof val === 'string') {
    if (allowCreator && ALL_STICKERS.includes(val as ProfileAvatarSticker)) {
      return val as ProfileAvatarSticker;
    }
    if (STANDARD_STICKERS.includes(val as ProfileAvatarSticker)) {
      return val as ProfileAvatarSticker;
    }
  }
  return fallback;
}

function normalizePresence(val: unknown): ProfilePresenceStatus {
  if (typeof val === 'string' && PRESENCE_STATUSES.includes(val as ProfilePresenceStatus)) {
    return val as ProfilePresenceStatus;
  }
  return 'online';
}

function parsePublicProfileDoc(
  data: Record<string, unknown>,
  fallbackUid: string
): PublicProfile | null {
  const uid = typeof data.uid === 'string' && data.uid ? data.uid : fallbackUid;
  const displayName =
    typeof data.displayName === 'string' ? data.displayName.trim() : '';
  if (!uid || !displayName) return null;

  const isCreator = data.isCreator === true;
  const lastSeenRaw = data.lastSeenAt as { toDate?: () => Date } | undefined;
  const lastSeenAtISO =
    lastSeenRaw && typeof lastSeenRaw.toDate === 'function'
      ? lastSeenRaw.toDate().toISOString()
      : new Date(0).toISOString();

  return {
    uid,
    displayName,
    photoURL: sanitizePhotoURL(
      typeof data.photoURL === 'string' ? data.photoURL : ''
    ),
    bio: typeof data.bio === 'string' ? data.bio.slice(0, 180) : '',
    department:
      typeof data.department === 'string' ? data.department.slice(0, 80) : '',
    accentTheme: normalizeTheme(
      data.accentTheme,
      isCreator,
      isCreator ? 'gold' : 'blue'
    ),
    avatarFrame: normalizeFrame(
      data.avatarFrame,
      isCreator,
      isCreator ? 'creator_aurora' : 'classic'
    ),
    avatarSticker: normalizeSticker(
      data.avatarSticker,
      isCreator,
      isCreator ? 'spark' : 'none'
    ),
    creatorBadgeText: '',
    isCreator,
    isPublic: data.isPublic !== false,
    presenceStatus: normalizePresence(data.presenceStatus),
    lastSeenAtISO,
  };
}

export function isProfileOnlineNow(lastSeenAtISO: string): boolean {
  const ts = Date.parse(lastSeenAtISO);
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts <= ONLINE_THRESHOLD_MS;
}

export function formatKhmerLastSeen(lastSeenAtISO: string): string {
  const ts = Date.parse(lastSeenAtISO);
  if (Number.isNaN(ts) || ts <= 0) return 'មិនទាន់មានសកម្មភាព';
  const diffMs = Math.max(0, Date.now() - ts);
  if (diffMs <= ONLINE_THRESHOLD_MS) return 'កំពុងអនឡាញឥឡូវ';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `សកម្ម ${mins} នាទីមុន`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `សកម្ម ${hours} ម៉ោងមុន`;
  const days = Math.floor(hours / 24);
  return `សកម្ម ${days} ថ្ងៃមុន`;
}

export async function syncPublicProfileOnLogin(
  user: User,
  preferredDisplayName: string,
  isCreator: boolean
): Promise<void> {
  const safeName = (
    preferredDisplayName ||
    user.displayName ||
    user.email?.split('@')[0] ||
    'អ្នកប្រើប្រាស់'
  )
    .trim()
    .slice(0, 120);
  if (!safeName) return;

  const path = `publicProfiles/${user.uid}`;
  const ref = doc(db, 'publicProfiles', user.uid);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: safeName,
        photoURL: DEFAULT_PUBLIC_USER_AVATAR_URL,
        bio: '',
        department: '',
        accentTheme: isCreator ? 'gold' : 'blue',
        avatarFrame: isCreator ? 'creator_aurora' : 'classic',
        avatarSticker: isCreator ? 'spark' : 'none',
        creatorBadgeText: '',
        isCreator,
        isPublic: true,
        presenceStatus: 'online',
        lastSeenAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const existing = snap.data() as Record<string, unknown>;
    const nextCreator = isCreator;
    const nextTheme = normalizeTheme(
      existing.accentTheme,
      nextCreator,
      nextCreator ? 'gold' : 'blue'
    );
    const nextFrame = normalizeFrame(
      existing.avatarFrame,
      nextCreator,
      nextCreator ? 'creator_aurora' : 'classic'
    );
    const nextSticker = normalizeSticker(
      existing.avatarSticker,
      nextCreator,
      nextCreator ? 'spark' : 'none'
    );

    const updatePayload: Record<string, unknown> = {
      displayName:
        typeof existing.displayName === 'string' && existing.displayName.trim()
          ? existing.displayName.trim().slice(0, 120)
          : safeName,
      photoURL: DEFAULT_PUBLIC_USER_AVATAR_URL,
      accentTheme: nextTheme,
      avatarFrame: nextFrame,
      avatarSticker: nextSticker,
      creatorBadgeText: '',
      isCreator: nextCreator,
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await updateDoc(ref, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function touchPresenceHeartbeat(
  uid: string,
  presenceStatus?: ProfilePresenceStatus
): Promise<void> {
  const path = `publicProfiles/${uid}`;
  const ref = doc(db, 'publicProfiles', uid);
  try {
    const payload: Record<string, unknown> = {
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (presenceStatus && PRESENCE_STATUSES.includes(presenceStatus)) {
      payload.presenceStatus = presenceStatus;
    }
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCustomPublicProfile(
  user: User,
  input: CustomProfileUpdateInput,
  isCreator: boolean
): Promise<string> {
  const cleanName = input.displayName.trim().slice(0, 120);
  if (cleanName.length < 2) {
    throw new Error('សូមបញ្ចូលឈ្មោះបង្ហាញយ៉ាងតិច ២ តួអក្សរ។');
  }

  const cleanPhoto = sanitizePhotoURL(input.photoURL);
  const cleanBio = input.bio.trim().slice(0, 180);
  const cleanDept = input.department.trim().slice(0, 80);
  const cleanTheme = normalizeTheme(input.accentTheme, isCreator, 'blue');
  const cleanFrame = normalizeFrame(input.avatarFrame, isCreator, 'classic');
  const cleanSticker = normalizeSticker(input.avatarSticker, isCreator, 'none');
  const cleanCreatorBadge = '';
  const cleanPresence = normalizePresence(input.presenceStatus);

  // Sync displayName to private /users/{uid} document first
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    await updateDoc(userRef, {
      displayName: cleanName,
      photoURL: cleanPhoto,
      profileCompleted: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  // Update public /publicProfiles/{uid} with masked gold User avatar so real photos stay private
  const publicPath = `publicProfiles/${user.uid}`;
  const publicRef = doc(db, 'publicProfiles', user.uid);
  try {
    const snap = await getDoc(publicRef);
    const sharedFields = {
      displayName: cleanName,
      photoURL: DEFAULT_PUBLIC_USER_AVATAR_URL,
      bio: cleanBio,
      department: cleanDept,
      accentTheme: cleanTheme,
      avatarFrame: cleanFrame,
      avatarSticker: cleanSticker,
      creatorBadgeText: cleanCreatorBadge,
      isCreator,
      isPublic: Boolean(input.isPublic),
      presenceStatus: cleanPresence,
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(publicRef, {
        uid: user.uid,
        ...sharedFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(publicRef, sharedFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, publicPath);
  }

  try {
    await updateProfile(user, { displayName: cleanName });
  } catch {
    // Firestore is primary source of truth
  }

  return cleanName;
}

export function subscribeMyPublicProfile(
  uid: string,
  onData: (profile: PublicProfile | null) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = `publicProfiles/${uid}`;
  const ref = doc(db, 'publicProfiles', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(parsePublicProfileDoc(snap.data() as Record<string, unknown>, uid));
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribePublicDirectory(
  onData: (profiles: PublicProfile[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = 'publicProfiles';
  const q = query(collection(db, 'publicProfiles'), where('isPublic', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: PublicProfile[] = [];
      snapshot.forEach((docSnap) => {
        const parsed = parsePublicProfileDoc(
          docSnap.data() as Record<string, unknown>,
          docSnap.id
        );
        if (parsed) list.push(parsed);
      });

      list.sort((a, b) => {
        const aOnline = isProfileOnlineNow(a.lastSeenAtISO);
        const bOnline = isProfileOnlineNow(b.lastSeenAtISO);
        if (aOnline !== bOnline) return aOnline ? -1 : 1;
        return b.lastSeenAtISO.localeCompare(a.lastSeenAtISO);
      });

      onData(list);
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeProfileLikes(
  targetUid: string,
  currentUid: string | null,
  onData: (info: { count: number; likedByMe: boolean }) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = `publicProfiles/${targetUid}/likes`;
  const q = query(
    collection(db, 'publicProfiles', targetUid, 'likes'),
    where('targetUid', '==', targetUid)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      let likedByMe = false;
      snapshot.forEach((docSnap) => {
        if (currentUid && docSnap.id === currentUid) {
          likedByMe = true;
        }
      });
      onData({ count: snapshot.size, likedByMe });
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function toggleProfileLike(
  targetUid: string,
  currentUid: string,
  currentlyLiked: boolean
): Promise<void> {
  const path = `publicProfiles/${targetUid}/likes/${currentUid}`;
  const ref = doc(db, 'publicProfiles', targetUid, 'likes', currentUid);

  try {
    if (currentlyLiked) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        targetUid,
        reactorUid: currentUid,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      currentlyLiked ? OperationType.DELETE : OperationType.CREATE,
      path
    );
  }
}
