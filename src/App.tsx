/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  linkWithCredential,
  onAuthStateChanged,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { Cloud, KeyRound, LogIn } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthWelcomeScreen } from './components/AuthWelcomeScreen';
import { BackupModal } from './components/BackupModal';
import {
  CheckInCelebration,
  type CelebrationState,
} from './components/CheckInCelebration';
import { CommunityProfilesView } from './components/CommunityProfilesView';
import { CosmicSplashLoader } from './components/CosmicSplashLoader';
import { CosmicTodayCalendarCard } from './components/CosmicTodayCalendarCard';
import { CustomProfileModal } from './components/CustomProfileModal';
import { EmailVerificationScreen } from './components/EmailVerificationScreen';
import { Header } from './components/Header';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { KhmerHolidayCalendarView } from './components/KhmerHolidayCalendarView';
import { LinkPasswordModal } from './components/LinkPasswordModal';
import { LogbookSection } from './components/LogbookSection';
import { MobileAccountView } from './components/MobileAccountView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MonthlyAnalyticsView } from './components/MonthlyAnalyticsView';
import { MonthlySummaryStrip } from './components/MonthlySummaryStrip';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PrintableReportSheet } from './components/PrintableReportSheet';
import { ProfileShowcaseModal } from './components/ProfileShowcaseModal';
import { RealNameSetupScreen } from './components/RealNameSetupScreen';
import { RecordModal } from './components/RecordModal';
import { ToastContainer } from './components/Toast';
import { TodayConsole } from './components/TodayConsole';
import { auth, googleProvider } from './firebase';
import type {
  AppView,
  AttendanceRecord,
  LeaveCategory,
  RecordType,
  ToastMessage,
} from './types/attendance';
import type { CustomProfileUpdateInput, PublicProfile } from './types/profile';
import { isCreatorAccount } from './utils/creator';
import {
  deleteUserAttendanceRecord,
  ensureUserProfile,
  saveUserAttendanceRecord,
  subscribeUserAttendance,
  updateUserRealName,
  type UserProfileData,
} from './utils/firestoreAttendance';
import {
  isProfileOnlineNow,
  sanitizePhotoURL,
  saveCustomPublicProfile,
  subscribeMyPublicProfile,
  subscribePublicDirectory,
  syncPublicProfileOnLogin,
  touchPresenceHeartbeat,
} from './utils/firestoreProfiles';
import { isInAppBrowser, isIOSDevice } from './utils/browserEnv';
import {
  exportMonthToCsv,
  loadAttendanceRecords,
  saveAttendanceRecords,
} from './utils/storage';
import {
  APP_VERSION,
  buildMonthlyProofSummaryText,
  computeMonthlySummary,
  evaluateAfternoonArrival,
  evaluateArrival,
  evaluateDeparture,
  formatKhmerMonthYear,
  formatTime12h,
  getLocalDateISO,
  getLocalMonthKey,
  getTimeNowHHMM,
} from './utils/time';

const THEME_STORAGE_KEY = 'khmer_attendance_theme';
const MOBILE_SWIPE_TABS: AppView[] = [
  'today',
  'history',
  'calendar',
  'report',
  'account',
];

function getInitialIsDark(): boolean {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return true;
  } catch {
    return true;
  }
}

function getInitialAppView(): AppView {
  try {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    if (
      viewParam === 'today' ||
      viewParam === 'history' ||
      viewParam === 'calendar' ||
      viewParam === 'report' ||
      viewParam === 'community' ||
      viewParam === 'account'
    ) {
      return viewParam;
    }
  } catch {
    // Ignore URL parsing issues safely
  }
  return 'today';
}

class RequiresRecentLoginError extends Error {
  constructor() {
    super('REQUIRES_RECENT_LOGIN');
    this.name = 'RequiresRecentLoginError';
  }
}

function mapAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const message = error instanceof Error ? error.message : '';
  const combined = `${code} ${message}`.toLowerCase();

  if (combined.includes('operation-not-allowed')) {
    return 'មុខងារចូលដោយ Email/Password មិនទាន់បានបើកក្នុង Firebase Console ទេ — សូមចូល Firebase Console → Authentication → Sign-in method → បើក Email/Password ជាមុនសិន។';
  }
  if (combined.includes('unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return host
      ? `Domain «${host}» មិនទាន់បានអនុញ្ញាតក្នុង Firebase Console → Authentication → Settings → Authorized domains នៅឡើយទេ។`
      : 'Domain បច្ចុប្បន្នមិនទាន់បានអនុញ្ញាតក្នុង Firebase Authorized domains នៅឡើយទេ។';
  }
  if (combined.includes('popup-blocked')) {
    return 'Browser បានរាំងខ្ទប់ Popup — សូមអនុញ្ញាត Popup ឬចាកចេញហើយចូលតាម Google ម្តងទៀត រួចកំណត់ពាក្យសម្ងាត់ភ្លាម។';
  }
  if (
    combined.includes('popup-closed-by-user') ||
    combined.includes('cancelled-popup-request')
  ) {
    return 'អ្នកបានបិទផ្ទាំងបញ្ជាក់ Google មុនពេលរួចរាល់ — សូមសាកល្បងម្តងទៀត។';
  }
  if (combined.includes('user-mismatch')) {
    return 'អ្នកបានជ្រើសគណនី Google ផ្សេង — សូមជ្រើសគណនី Gmail ដែលកំពុងចូលប្រើបច្ចុប្បន្ន។';
  }
  if (
    combined.includes('invalid-credential') ||
    combined.includes('wrong-password') ||
    combined.includes('user-not-found')
  ) {
    return 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ — ប្រសិនបើអ្នកធ្លាប់ចូលតែប៊ូតុង Google សូមចូលតាម Google លើកុំព្យូទ័រ/Safari ម្តង រួចចុច «កំណត់ Password»។';
  }
  if (combined.includes('email-already-in-use') || combined.includes('credential-already-in-use')) {
    return 'អ៊ីមែល Gmail នេះមានគណនី ឬពាក្យសម្ងាត់រួចហើយ — សូមជ្រើស «ចូលគណនី» ឬចូលតាម Google ដើម្បីប្រើប្រាស់។';
  }
  if (combined.includes('weak-password')) {
    return 'ពាក្យសម្ងាត់ខ្សោយពេក — សូមប្រើយ៉ាងតិច ៦ តួអក្សរ។';
  }
  if (combined.includes('invalid-email')) {
    return 'ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ សូមពិនិត្យម្តងទៀត។';
  }
  if (combined.includes('too-many-requests')) {
    return 'សាកល្បងច្រើនដងពេក — សូមរង់ចាំបន្តិចរួចសាកល្បងម្តងទៀត។';
  }
  if (combined.includes('provider-already-linked')) {
    return 'គណនីនេះបានភ្ជាប់ពាក្យសម្ងាត់រួចរាល់ហើយ — អ្នកអាចប្រើ Gmail + ពាក្យសម្ងាត់ដើម្បី Login លើ Device ផ្សេងបាន។';
  }
  if (combined.includes('requires-recent-login')) {
    return 'សូមបញ្ជាក់ការចូលគណនី Google ម្តងទៀតដើម្បីបន្តកំណត់ពាក្យសម្ងាត់។';
  }
  if (combined.includes('network-request-failed')) {
    return 'ការតភ្ជាប់អ៊ីនធឺណិតមានបញ្ហា — សូមពិនិត្យបណ្តាញរបស់អ្នក។';
  }
  return 'មិនអាចដំណើរការគណនីបានទេ សូមសាកល្បងម្តងទៀត។';
}

interface ModalState {
  isOpen: boolean;
  initialDate: string;
  initialType: RecordType;
  initialLeaveCategory?: LeaveCategory;
  initialNote?: string;
  editingRecord?: AttendanceRecord;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [guestMode, setGuestMode] = useState(false);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [records, setRecords] = useState<AttendanceRecord[]>(() =>
    loadAttendanceRecords()
  );
  const [todayISO, setTodayISO] = useState<string>(() => getLocalDateISO());
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getLocalMonthKey()
  );
  const [activeView, setActiveView] = useState<AppView>(() => getInitialAppView());
  const [myPublicProfile, setMyPublicProfile] = useState<PublicProfile | null>(null);
  const [publicProfiles, setPublicProfiles] = useState<PublicProfile[]>([]);
  const [isDirectoryLoading, setIsDirectoryLoading] = useState(false);
  const [showcaseProfile, setShowcaseProfile] = useState<PublicProfile | null>(null);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isEditNameOpen, setIsEditNameOpen] = useState(false);
  const [isLinkPasswordOpen, setIsLinkPasswordOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [emailVerifiedTick, setEmailVerifiedTick] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() => getInitialIsDark());

  const migratedUidsRef = useRef<Set<string>>(new Set());
  const authRunIdRef = useRef<number>(0);
  const celebrationTimerRef = useRef<number | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const [modalState, setModalState] = useState<ModalState>({
    isOpen: false,
    initialDate: todayISO,
    initialType: 'work',
  });

  // Sync html.dark class and mobile browser theme-color whenever isDark changes
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#060b1b' : '#f4f7fb');
    }
  }, [isDark]);

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      } catch {
        // Ignore storage errors safely
      }
      return next;
    });
  }, []);

  const handleSelectView = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showToast = useCallback(
    (type: ToastMessage['type'], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerCelebration = useCallback(
    (mode: CelebrationState['mode'], time: string, subtitle: string) => {
      if (celebrationTimerRef.current !== null) {
        window.clearTimeout(celebrationTimerRef.current);
      }
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setCelebration({ id, mode, time, subtitle });
      celebrationTimerRef.current = window.setTimeout(() => {
        setCelebration(null);
        celebrationTimerRef.current = null;
      }, 1250);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current !== null) {
        window.clearTimeout(celebrationTimerRef.current);
      }
    };
  }, []);

  // Auth listener + Firestore real-time subscription
  useEffect(() => {
    let unsubscribeAttendance: (() => void) | null = null;
    let unsubscribeMyProfile: (() => void) | null = null;
    let unsubscribeDirectory: (() => void) | null = null;

    const cleanupProfileSubs = () => {
      if (unsubscribeMyProfile) {
        unsubscribeMyProfile();
        unsubscribeMyProfile = null;
      }
      if (unsubscribeDirectory) {
        unsubscribeDirectory();
        unsubscribeDirectory = null;
      }
    };

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      const runId = ++authRunIdRef.current;

      if (unsubscribeAttendance) {
        unsubscribeAttendance();
        unsubscribeAttendance = null;
      }
      cleanupProfileSubs();

      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setUserProfile(null);
        setMyPublicProfile(null);
        setPublicProfiles([]);
        setIsDirectoryLoading(false);
        setShowcaseProfile(null);
        setIsProfileLoading(false);
        setIsCloudSyncing(false);
        setRecords(loadAttendanceRecords());
        return;
      }

      setGuestMode(false);
      setSignInError(null);

      // Firestore rules require request.auth.token.email_verified == true.
      if (!firebaseUser.emailVerified) {
        setUserProfile(null);
        setMyPublicProfile(null);
        setPublicProfiles([]);
        setIsDirectoryLoading(false);
        setShowcaseProfile(null);
        setIsProfileLoading(false);
        setIsCloudSyncing(false);
        return;
      }

      setIsProfileLoading(true);
      setIsCloudSyncing(true);
      let loadedProfile: UserProfileData;
      try {
        loadedProfile = await ensureUserProfile(firebaseUser);
        if (authRunIdRef.current !== runId) return;
        setUserProfile(loadedProfile);
        setIsProfileLoading(false);
      } catch {
        if (authRunIdRef.current !== runId) return;
        setIsProfileLoading(false);
        setIsCloudSyncing(false);
        showToast('error', 'មិនអាចភ្ជាប់គណនីទៅ Cloud បានទេ។');
        return;
      }

      if (authRunIdRef.current !== runId) return;

      const creatorFlag = isCreatorAccount(firebaseUser);
      if (loadedProfile.profileCompleted) {
        void syncPublicProfileOnLogin(
          firebaseUser,
          loadedProfile.displayName,
          creatorFlag
        ).catch(() => {
          // Presence/public profile sync is non-blocking
        });
      }

      unsubscribeMyProfile = subscribeMyPublicProfile(
        firebaseUser.uid,
        (nextPublicProfile) => {
          if (authRunIdRef.current !== runId) return;
          setMyPublicProfile(nextPublicProfile);
        },
        () => {
          // Handled inside helper
        }
      );

      setIsDirectoryLoading(true);
      unsubscribeDirectory = subscribePublicDirectory(
        (list) => {
          if (authRunIdRef.current !== runId) return;
          setPublicProfiles(list);
          setIsDirectoryLoading(false);
        },
        () => {
          if (authRunIdRef.current !== runId) return;
          setIsDirectoryLoading(false);
        }
      );

      unsubscribeAttendance = subscribeUserAttendance(
        firebaseUser.uid,
        async (cloudRecords) => {
          if (authRunIdRef.current !== runId) return;
          setIsCloudSyncing(false);
          setRecords(cloudRecords);

          // Migrate valid local browser records not yet on Cloud once per login session
          if (!migratedUidsRef.current.has(firebaseUser.uid)) {
            migratedUidsRef.current.add(firebaseUser.uid);
            const localRecords = loadAttendanceRecords();
            const cloudDates = new Set(cloudRecords.map((r) => r.date));
            const pendingLocal = localRecords.filter(
              (r) =>
                !cloudDates.has(r.date) &&
                /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
                (r.type === 'leave' || (r.type === 'work' && Boolean(r.checkIn)))
            );
            if (pendingLocal.length > 0) {
              try {
                for (const item of pendingLocal) {
                  await saveUserAttendanceRecord(firebaseUser.uid, item, false);
                }
                showToast(
                  'success',
                  `បានផ្ទេរកំណត់ត្រាចាស់ ${pendingLocal.length} ថ្ងៃទៅគណនី Gmail រួចរាល់។`
                );
              } catch {
                showToast('error', 'ការផ្ទេរទិន្នន័យចាស់ខ្លះទៅ Cloud មានបញ្ហា។');
              }
            }
          }
        },
        () => {
          if (authRunIdRef.current !== runId) return;
          setIsCloudSyncing(false);
        }
      );
    });

    return () => {
      authRunIdRef.current += 1;
      unsubscribeAuth();
      if (unsubscribeAttendance) unsubscribeAttendance();
      cleanupProfileSubs();
    };
  }, [showToast, emailVerifiedTick]);

  // Live presence heartbeat while user is active on the app
  useEffect(() => {
    if (!user || !user.emailVerified || !userProfile?.profileCompleted) return;

    const pingPresence = () => {
      if (document.visibilityState !== 'visible') return;
      void touchPresenceHeartbeat(user.uid).catch(() => {
        // Non-blocking heartbeat
      });
    };

    const intervalId = window.setInterval(pingPresence, 120_000);
    document.addEventListener('visibilitychange', pingPresence);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', pingPresence);
    };
  }, [user, userProfile?.profileCompleted]);

  // Keep localStorage synced when signed out
  useEffect(() => {
    if (authReady && !user) {
      saveAttendanceRecords(records);
    }
  }, [records, authReady, user]);

  // Keep todayISO fresh if the browser tab remains open past midnight
  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = getLocalDateISO();
      setTodayISO((prev) => (prev === current ? prev : current));
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setSignInError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      const message = error instanceof Error ? error.message : '';
      const combined = `${code} ${message}`.toLowerCase();

      if (
        combined.includes('popup-closed-by-user') ||
        combined.includes('cancelled-popup-request')
      ) {
        if (isIOSDevice() || isInAppBrowser()) {
          setSignInError(
            'ប្រសិនបើផ្ទាំង Login បង្ហាញ «missing initial state» លើ iPhone/Brave សូមបិទ Brave Shields ឬចម្លងតំណទៅបើកក្នុង Safari។'
          );
        }
        return;
      }

      if (combined.includes('unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        const errText = host
          ? `Domain «${host}» មិនទាន់បានអនុញ្ញាតក្នុង Firebase Authentication → Authorized domains នៅឡើយទេ។`
          : 'Domain បច្ចុប្បន្នមិនទាន់បានអនុញ្ញាតក្នុង Firebase Authorized domains នៅឡើយទេ។';
        setSignInError(errText);
        showToast('error', errText);
        return;
      }

      if (combined.includes('popup-blocked')) {
        const errText =
          'Browser បានរាំងខ្ទប់ Popup — សូមអនុញ្ញាត Popup ឬបើកតំណនេះក្នុង Safari / Chrome។';
        setSignInError(errText);
        showToast('error', errText);
        return;
      }

      const fallbackText =
        isIOSDevice() || isInAppBrowser()
          ? 'មិនអាចចូលគណនី Google លើ Browser នេះបានទេ — សូមបិទ Brave Shields ឬបើកតំណក្នុង Safari។'
          : 'មិនអាចចូលគណនី Google បានទេ សូមសាកល្បងម្តងទៀត។';
      setSignInError(fallbackText);
      showToast('error', fallbackText);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setSignInError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      const friendly = mapAuthErrorMessage(error);
      showToast('error', friendly);
      throw new Error(friendly);
    }
  };

  const handleEmailSignUp = async (email: string, password: string) => {
    setSignInError(null);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      try {
        await sendEmailVerification(credential.user);
      } catch {
        // Verification email can also be resent from EmailVerificationScreen
      }
      showToast(
        'info',
        'បានបង្កើតគណនីរួចរាល់ — សូមចុចលើតំណ Verify ក្នុងប្រអប់សំបុត្រ Gmail របស់អ្នក។'
      );
    } catch (error) {
      const friendly = mapAuthErrorMessage(error);
      showToast('error', friendly);
      throw new Error(friendly);
    }
  };

  const handleResetPassword = async (email: string) => {
    setSignInError(null);
    try {
      await sendPasswordResetEmail(auth, email);
      showToast('success', `បានផ្ញើតំណកំណត់ពាក្យសម្ងាត់ថ្មីទៅ ${email} រួចរាល់។`);
    } catch (error) {
      const friendly = mapAuthErrorMessage(error);
      showToast('error', friendly);
      throw new Error(friendly);
    }
  };

  const handleLinkPassword = async (password: string, forceReauth = false) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      throw new Error('មិនមានអ៊ីមែលគណនីសម្រាប់ភ្ជាប់ពាក្យសម្ងាត់ទេ។');
    }

    const credential = EmailAuthProvider.credential(currentUser.email, password);

    if (forceReauth) {
      try {
        await reauthenticateWithPopup(currentUser, googleProvider);
      } catch (error) {
        const friendly = mapAuthErrorMessage(error);
        showToast('error', friendly);
        throw new Error(friendly);
      }
    }

    try {
      await linkWithCredential(currentUser, credential);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      if (code === 'auth/requires-recent-login') {
        throw new RequiresRecentLoginError();
      }
      const friendly = mapAuthErrorMessage(error);
      showToast('error', friendly);
      throw new Error(friendly);
    }

    await currentUser.reload();
    setEmailVerifiedTick((prev) => prev + 1);
    showToast(
      'success',
      'បានកំណត់ពាក្យសម្ងាត់រួចរាល់! ឥឡូវអ្នកអាចប្រើ Gmail + ពាក្យសម្ងាត់ដើម្បី Login លើគ្រប់ Device។'
    );
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
    showToast('info', 'បានផ្ញើអ៊ីមែលបញ្ជាក់ម្តងទៀតរួចរាល់។');
  };

  const handleCheckEmailVerified = async (): Promise<boolean> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return false;
    await currentUser.reload();
    await currentUser.getIdToken(true);
    if (currentUser.emailVerified) {
      setEmailVerifiedTick((prev) => prev + 1);
      showToast('success', 'បានបញ្ជាក់អ៊ីមែល Gmail ជោគជ័យ!');
      return true;
    }
    return false;
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setGuestMode(false);
      setUserProfile(null);
      setMyPublicProfile(null);
      setPublicProfiles([]);
      setShowcaseProfile(null);
      setIsLinkPasswordOpen(false);
      setActiveView('today');
      showToast('info', 'បានចាកចេញពីគណនី Gmail រួចរាល់។');
    } catch {
      showToast('error', 'មិនអាចចាកចេញបានទេ។');
    }
  };

  const handleSaveRealName = async (realName: string) => {
    if (!user) return;
    const savedName = await updateUserRealName(user, realName);
    setUserProfile((prev) =>
      prev
        ? { ...prev, displayName: savedName, profileCompleted: true }
        : {
            uid: user.uid,
            email: user.email || '',
            displayName: savedName,
            photoURL: user.photoURL || '',
            profileCompleted: true,
          }
    );
    void syncPublicProfileOnLogin(user, savedName, isCreatorAccount(user)).catch(
      () => {
        // Non-blocking sync
      }
    );
    showToast('success', `សូមស្វាគមន៍ ${savedName}! គណនីរបស់អ្នករួចរាល់ហើយ។`);
  };

  const handleSaveCustomProfile = async (input: CustomProfileUpdateInput) => {
    if (!user) return;
    const savedName = await saveCustomPublicProfile(
      user,
      input,
      isCreatorAccount(user)
    );
    const cleanPhoto = sanitizePhotoURL(input.photoURL);
    setUserProfile((prev) =>
      prev
        ? {
            ...prev,
            displayName: savedName,
            photoURL: cleanPhoto,
            profileCompleted: true,
          }
        : {
            uid: user.uid,
            email: user.email || '',
            displayName: savedName,
            photoURL: cleanPhoto,
            profileCompleted: true,
          }
    );
    showToast('success', 'បានរក្សាទុកការតុបតែង Profile រួចរាល់!');
  };

  const todayRecord = useMemo(
    () => records.find((r) => r.date === todayISO),
    [records, todayISO]
  );

  const monthlySummary = useMemo(
    () => computeMonthlySummary(records, selectedMonth),
    [records, selectedMonth]
  );

  const upsertRecord = useCallback(
    async (nextRecord: AttendanceRecord) => {
      const existsLocally = records.some((r) => r.date === nextRecord.date);
      if (user) {
        try {
          await saveUserAttendanceRecord(user.uid, nextRecord, existsLocally);
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          if (msg.includes('Quota exceeded')) {
            showToast(
              'error',
              'ប្រព័ន្ធ Cloud ឈានដល់កម្រិតប្រចាំថ្ងៃហើយ សូមសាកល្បងម្តងទៀតនៅថ្ងៃស្អែក។'
            );
          } else {
            showToast('error', 'មានបញ្ហាក្នុងការរក្សាទុកទិន្នន័យលើ Cloud។');
          }
          throw err;
        }
      } else {
        setRecords((prev) => {
          const filtered = prev.filter((r) => r.date !== nextRecord.date);
          return [nextRecord, ...filtered].sort((a, b) =>
            b.date.localeCompare(a.date)
          );
        });
      }
    },
    [records, user, showToast]
  );

  const handleCheckInNow = async () => {
    const nowTime = getTimeNowHHMM();
    const record: AttendanceRecord = {
      date: todayISO,
      type: 'work',
      checkIn: nowTime,
      breakOut: null,
      breakIn: null,
      checkOut: null,
      leaveCategory: null,
      note: '',
      updatedAt: new Date().toISOString(),
    };
    try {
      await upsertRecord(record);
      setSelectedMonth(todayISO.slice(0, 7));
      const arrival = evaluateArrival(nowTime);
      const formattedTime = formatTime12h(nowTime);
      triggerCelebration('checkin', formattedTime, arrival.label);
      showToast('success', `បានចូលធ្វើការម៉ោង ${formattedTime} · ${arrival.label}`);
    } catch {
      // Handled in upsertRecord
    }
  };

  const handleAfternoonCheckInNow = async () => {
    if (!todayRecord || todayRecord.type !== 'work' || !todayRecord.checkIn) {
      return;
    }
    const nowTime = getTimeNowHHMM();
    const updated: AttendanceRecord = {
      ...todayRecord,
      breakOut: null,
      breakIn: nowTime,
      updatedAt: new Date().toISOString(),
    };
    try {
      await upsertRecord(updated);
      const afternoonArrival = evaluateAfternoonArrival(nowTime);
      const formattedTime = formatTime12h(nowTime);
      triggerCelebration('afternoon', formattedTime, afternoonArrival.label);
      showToast(
        'success',
        `បានចូលធ្វើការវិញម៉ោង ${formattedTime} · ${afternoonArrival.label}`
      );
    } catch {
      // Handled in upsertRecord
    }
  };

  const handleCheckOutNow = async (note: string) => {
    if (!todayRecord || todayRecord.type !== 'work' || !todayRecord.checkIn) {
      return;
    }
    const nowTime = getTimeNowHHMM();
    const updated: AttendanceRecord = {
      ...todayRecord,
      checkOut: nowTime,
      note: note.trim(),
      updatedAt: new Date().toISOString(),
    };
    try {
      await upsertRecord(updated);
      const departure = evaluateDeparture(nowTime);
      const formattedTime = formatTime12h(nowTime);
      triggerCelebration('checkout', formattedTime, departure.label);
      showToast('success', `បានចេញពីធ្វើការម៉ោង ${formattedTime} · ${departure.label}`);
    } catch {
      // Handled in upsertRecord
    }
  };

  const handleSaveTodayNote = async (note: string) => {
    if (!todayRecord) return;
    const updated: AttendanceRecord = {
      ...todayRecord,
      note: note.trim(),
      updatedAt: new Date().toISOString(),
    };
    try {
      await upsertRecord(updated);
      showToast('success', 'បានរក្សាទុកកំណត់ចំណាំថ្ងៃនេះរួចរាល់។');
    } catch {
      // Handled in upsertRecord
    }
  };

  const handleOpenLeaveToday = () => {
    setModalState({
      isOpen: true,
      initialDate: todayISO,
      initialType: 'leave',
      editingRecord: todayRecord?.type === 'leave' ? todayRecord : undefined,
    });
  };

  const handleOpenEditToday = () => {
    setModalState({
      isOpen: true,
      initialDate: todayISO,
      initialType: todayRecord?.type ?? 'work',
      editingRecord: todayRecord,
    });
  };

  const handleOpenAddModal = () => {
    const defaultDate =
      selectedMonth === todayISO.slice(0, 7) ? todayISO : `${selectedMonth}-01`;
    setModalState({
      isOpen: true,
      initialDate: defaultDate,
      initialType: 'work',
      initialLeaveCategory: undefined,
      initialNote: undefined,
    });
  };

  const handleOpenAddEntryForDate = useCallback(
    ({
      date,
      type,
      leaveCategory,
      note,
    }: {
      date: string;
      type: RecordType;
      leaveCategory?: LeaveCategory;
      note?: string;
    }) => {
      setModalState({
        isOpen: true,
        initialDate: date,
        initialType: type,
        initialLeaveCategory: leaveCategory,
        initialNote: note,
        editingRecord: undefined,
      });
    },
    []
  );

  const handleOpenEditModal = useCallback((record: AttendanceRecord) => {
    setModalState({
      isOpen: true,
      initialDate: record.date,
      initialType: record.type,
      initialLeaveCategory: undefined,
      initialNote: undefined,
      editingRecord: record,
    });
  }, []);

  const handleSelectMiniCalendarDate = useCallback(
    (dateISO: string, existingRecord?: AttendanceRecord) => {
      if (existingRecord) {
        handleOpenEditModal(existingRecord);
      } else {
        handleOpenAddEntryForDate({ date: dateISO, type: 'work' });
      }
    },
    [handleOpenAddEntryForDate, handleOpenEditModal]
  );

  const handleSaveModalRecord = async (saved: AttendanceRecord) => {
    try {
      await upsertRecord(saved);
      setSelectedMonth(saved.date.slice(0, 7));
      setModalState((prev) => ({ ...prev, isOpen: false, editingRecord: undefined }));
      showToast('success', `បានរក្សាទុកកំណត់ត្រាថ្ងៃ ${saved.date} រួចរាល់។`);
    } catch {
      // Handled in upsertRecord
    }
  };

  const handleDeleteRecord = async (date: string) => {
    if (user) {
      try {
        await deleteUserAttendanceRecord(user.uid, date);
        showToast('info', `បានលុបកំណត់ត្រាថ្ងៃ ${date} ។`);
      } catch {
        showToast('error', 'មិនអាចលុបកំណត់ត្រាលើ Cloud បានទេ។');
      }
    } else {
      setRecords((prev) => prev.filter((r) => r.date !== date));
      showToast('info', `បានលុបកំណត់ត្រាថ្ងៃ ${date} ។`);
    }
  };

  const handleExportCsv = () => {
    const monthCount = records.filter((r) =>
      r.date.startsWith(`${selectedMonth}-`)
    ).length;
    if (monthCount === 0) {
      showToast(
        'info',
        `មិនទាន់មានកំណត់ត្រាសម្រាប់${formatKhmerMonthYear(selectedMonth)}ដើម្បីទាញយកទេ។`
      );
      return;
    }
    const exported = exportMonthToCsv(records, selectedMonth);
    showToast(
      'success',
      `បានទាញយករបាយការណ៍ CSV (${exported} ថ្ងៃ) សម្រាប់${formatKhmerMonthYear(selectedMonth)}។`
    );
  };

  const handleCopyMonthlySummary = async (): Promise<boolean> => {
    const text = buildMonthlyProofSummaryText({
      records,
      monthKey: selectedMonth,
      summary: monthlySummary,
      ownerName: accountOwner,
    });

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      showToast('success', 'បានចម្លងសារសង្ខេបរួចរាល់ — អាច Paste ផ្ញើក្នុង Telegram ឬ Messenger បានភ្លាម!');
      return true;
    } catch {
      showToast('error', 'មិនអាចចម្លងអត្ថបទបានទេ សូមសាកល្បងម្តងទៀត។');
      return false;
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handleImportRecords = async (imported: AttendanceRecord[]) => {
    if (user) {
      const existingDates = new Set(records.map((r) => r.date));
      try {
        for (const item of imported) {
          await saveUserAttendanceRecord(
            user.uid,
            item,
            existingDates.has(item.date)
          );
        }
        showToast(
          'success',
          `បាននាំចូលកំណត់ត្រាចំនួន ${imported.length} ថ្ងៃទៅ Cloud ដោយជោគជ័យ។`
        );
      } catch {
        showToast('error', 'មានបញ្ហាក្នុងការនាំចូលទិន្នន័យទៅ Cloud។');
      }
    } else {
      setRecords((prev) => {
        const map = new Map<string, AttendanceRecord>();
        for (const item of prev) map.set(item.date, item);
        for (const item of imported) map.set(item.date, item);
        return Array.from(map.values()).sort((a, b) =>
          b.date.localeCompare(a.date)
        );
      });
      showToast(
        'success',
        `បាននាំចូលកំណត់ត្រាចំនួន ${imported.length} ថ្ងៃដោយជោគជ័យ។`
      );
    }
  };

  const handleClearAll = async () => {
    if (user) {
      try {
        for (const item of records) {
          await deleteUserAttendanceRecord(user.uid, item.date);
        }
        showToast('info', 'បានសម្អាតទិន្នន័យវត្តមានលើ Cloud ទាំងអស់រួចរាល់។');
      } catch {
        showToast('error', 'មិនអាចសម្អាតទិន្នន័យលើ Cloud បានទេ។');
      }
    } else {
      setRecords([]);
      showToast('info', 'បានសម្អាតទិន្នន័យវត្តមានទាំងអស់រួចរាល់។');
    }
  };

  const handleMobileTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) {
      swipeStartRef.current = null;
      return;
    }
    const target = e.target as HTMLElement | null;
    if (
      target &&
      target.closest('input, textarea, select, button, [data-swipe-ignore="true"]')
    ) {
      swipeStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    swipeStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
  };

  const handleMobileTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const elapsed = Date.now() - start.time;

    if (
      elapsed > 600 ||
      Math.abs(dx) < 64 ||
      Math.abs(dx) < Math.abs(dy) * 1.75
    ) {
      return;
    }

    const currentIndex = MOBILE_SWIPE_TABS.indexOf(activeView);
    if (currentIndex === -1) return;
    if (dx < 0 && currentIndex < MOBILE_SWIPE_TABS.length - 1) {
      handleSelectView(MOBILE_SWIPE_TABS[currentIndex + 1]);
    } else if (dx > 0 && currentIndex > 0) {
      handleSelectView(MOBILE_SWIPE_TABS[currentIndex - 1]);
    }
  };

  const accountOwner = user
    ? myPublicProfile?.displayName ||
      userProfile?.displayName ||
      user.displayName ||
      user.email
    : null;

  const isCreator = isCreatorAccount(user);

  const ownerPhotoURL = useMemo(() => {
    if (!user) return null;
    if (userProfile) {
      return sanitizePhotoURL(userProfile.photoURL) || null;
    }
    return sanitizePhotoURL(user.photoURL) || null;
  }, [user, userProfile]);

  const onlineProfilesCount = useMemo(
    () =>
      publicProfiles.filter((item) => isProfileOnlineNow(item.lastSeenAtISO))
        .length,
    [publicProfiles]
  );

  const activeShowcaseProfile = useMemo(() => {
    if (!showcaseProfile) return null;
    if (myPublicProfile && myPublicProfile.uid === showcaseProfile.uid) {
      return myPublicProfile;
    }
    return (
      publicProfiles.find((item) => item.uid === showcaseProfile.uid) ||
      showcaseProfile
    );
  }, [showcaseProfile, myPublicProfile, publicProfiles]);

  const hasPasswordLinked = Boolean(
    user?.providerData?.some((provider) => provider.providerId === 'password')
  );

  const isAppWorkspaceReady =
    authReady &&
    (guestMode ||
      (Boolean(user) &&
        Boolean(user?.emailVerified) &&
        Boolean(userProfile?.profileCompleted)));

  // Desktop keyboard shortcuts (ignored when typing in inputs or when modals are open)
  useEffect(() => {
    if (!isAppWorkspaceReady) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (
        modalState.isOpen ||
        isBackupOpen ||
        isEditNameOpen ||
        isLinkPasswordOpen ||
        Boolean(showcaseProfile)
      ) {
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
        return;
      }

      if (isShortcutsOpen) return;

      const key = e.key.toLowerCase();
      if (key === 'd') {
        e.preventDefault();
        handleToggleTheme();
      } else if (key === '1') {
        e.preventDefault();
        handleSelectView('today');
      } else if (key === '2') {
        e.preventDefault();
        handleSelectView('report');
      } else if (key === '3') {
        e.preventDefault();
        handleSelectView('calendar');
      } else if (key === '4') {
        e.preventDefault();
        handleSelectView('community');
      } else if (key === 'b') {
        e.preventDefault();
        setIsBackupOpen(true);
      } else if (key === 'n') {
        e.preventDefault();
        const defaultDate =
          selectedMonth === todayISO.slice(0, 7) ? todayISO : `${selectedMonth}-01`;
        setModalState({
          isOpen: true,
          initialDate: defaultDate,
          initialType: 'work',
        });
      } else if (key === 'c') {
        if (activeView === 'report' || todayRecord?.type === 'leave' || todayRecord?.checkOut) {
          return;
        }
        e.preventDefault();
        if (!todayRecord?.checkIn) {
          void handleCheckInNow();
        } else if (!todayRecord.breakIn) {
          void handleAfternoonCheckInNow();
        } else {
          void handleCheckOutNow(todayRecord.note ?? '');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!authReady || (user && isProfileLoading)) {
    return (
      <MotionConfig reducedMotion="user">
        <CosmicSplashLoader
          message={
            user
              ? 'កំពុងផ្ទុកគណនី និងទិន្នន័យរបស់អ្នក...'
              : 'កំពុងផ្ទុកគណនីរបស់អ្នក...'
          }
        />
      </MotionConfig>
    );
  }

  if (!user && !guestMode) {
    return (
      <>
        <AuthWelcomeScreen
          isDark={isDark}
          isSigningIn={isSigningIn}
          localRecordsCount={records.length}
          signInError={signInError}
          onToggleTheme={handleToggleTheme}
          onSignIn={handleSignIn}
          onEmailSignIn={handleEmailSignIn}
          onEmailSignUp={handleEmailSignUp}
          onResetPassword={handleResetPassword}
          onContinueWithoutLogin={() => {
            setSignInError(null);
            setGuestMode(true);
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (user && !user.emailVerified) {
    return (
      <>
        <EmailVerificationScreen
          user={user}
          onResendVerification={handleResendVerification}
          onCheckVerified={handleCheckEmailVerified}
          onSwitchAccount={handleSignOut}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (user && userProfile && !userProfile.profileCompleted) {
    return (
      <>
        <RealNameSetupScreen
          user={user}
          suggestedName={userProfile.displayName || user.displayName || ''}
          onSaveRealName={handleSaveRealName}
          onSwitchAccount={handleSignOut}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] flex flex-col cosmic-canvas text-slate-900 dark:text-slate-100 transition-colors duration-200 print:hidden">
        <Header
          activeView={activeView}
          isDark={isDark}
          user={user}
          displayNameOverride={accountOwner}
          ownerPhotoURL={ownerPhotoURL}
          publicProfile={myPublicProfile}
          authReady={authReady}
          hasPasswordLinked={hasPasswordLinked}
          isCreator={isCreator}
          onToggleTheme={handleToggleTheme}
          onSelectView={handleSelectView}
          onOpenBackup={() => setIsBackupOpen(true)}
          onOpenEditName={() => setIsEditNameOpen(true)}
          onOpenLinkPassword={() => setIsLinkPasswordOpen(true)}
          onOpenShortcuts={() => setIsShortcutsOpen(true)}
          onExportCsv={handleExportCsv}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        <main className="flex-1 max-w-[1320px] w-full mx-auto px-3.5 sm:px-6 pt-3 sm:pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-8 space-y-4 sm:space-y-6">
          {/* Google/Gmail Sign-In & Cloud Sync Banner when signed out */}
          {authReady && !user && (
            <div
              className={`${
                activeView === 'account' ? 'hidden md:flex' : 'flex'
              } cosmic-glass rounded-3xl p-4 sm:p-5 flex-col sm:flex-row sm:items-center justify-between gap-4`}
            >
              <div className="flex items-start gap-3">
                <Cloud className="w-5 h-5 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    ចូលគណនី Google / Gmail ដើម្បីរក្សាទុក និងបើកប្រើលើគ្រប់ឧបករណ៍
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-300/80">
                    សម្គាល់អត្តសញ្ញាណម្ចាស់កំណត់ត្រា និង Sync ទិន្នន័យដោយស្វ័យប្រវត្តិរវាងកុំព្យូទ័រ និងទូរស័ព្ទ។
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setGuestMode(false)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-100 cosmic-subcard hover:border-sky-400/45 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 shrink-0 text-blue-600 dark:text-sky-400" />
                  <span>Gmail + ពាក្យសម្ងាត់</span>
                </button>
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-white cosmic-tile-active rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>ចូលដោយប្រើ Gmail</span>
                </button>
              </div>
            </div>
          )}

          {isCloudSyncing && (
            <div className="cosmic-glass rounded-2xl p-4 text-sm text-slate-600 dark:text-sky-200">
              កំពុងផ្ទុកទិន្នន័យពីគណនី Gmail របស់អ្នក...
            </div>
          )}

          {/* Desktop & Tablet Workspace (2-column split on xl screens) */}
          <div className="hidden md:block space-y-6">
            <AnimatePresence mode="wait">
              {activeView === 'calendar' ? (
                <motion.div
                  key="desktop-calendar"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  <KhmerHolidayCalendarView
                    records={records}
                    selectedMonth={selectedMonth}
                    todayISO={todayISO}
                    onChangeMonth={setSelectedMonth}
                    onOpenAddEntryForDate={handleOpenAddEntryForDate}
                    onEditEntry={handleOpenEditModal}
                  />
                </motion.div>
              ) : activeView === 'community' ? (
                <motion.div
                  key="desktop-community"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CommunityProfilesView
                    isAuthenticated={Boolean(user && user.emailVerified)}
                    currentUid={user?.uid ?? null}
                    ownerPhotoURL={ownerPhotoURL}
                    myPublicProfile={myPublicProfile}
                    profiles={publicProfiles}
                    isLoading={isDirectoryLoading}
                    onSelectProfile={setShowcaseProfile}
                    onOpenCustomizeProfile={() => setIsEditNameOpen(true)}
                    onSignIn={handleSignIn}
                  />
                </motion.div>
              ) : activeView === 'report' ? (
                <motion.div
                  key="desktop-report"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  <MonthlyAnalyticsView
                    records={records}
                    selectedMonth={selectedMonth}
                    summary={monthlySummary}
                    onChangeMonth={setSelectedMonth}
                    onExportCsv={handleExportCsv}
                    onCopySummary={handleCopyMonthlySummary}
                    onPrintReport={handlePrintReport}
                    onAddEntry={handleOpenAddModal}
                    onEditEntry={handleOpenEditModal}
                    onDeleteEntry={handleDeleteRecord}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="desktop-home"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <MonthlySummaryStrip summary={monthlySummary} />

                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                    <div className="xl:col-span-5 space-y-6 xl:sticky xl:top-24">
                      <CosmicTodayCalendarCard
                        records={records}
                        selectedMonth={selectedMonth}
                        todayISO={todayISO}
                        onChangeMonth={setSelectedMonth}
                        onSelectDate={handleSelectMiniCalendarDate}
                        onOpenFullCalendar={() => handleSelectView('calendar')}
                      />

                      <TodayConsole
                        compactSplit
                        todayISO={todayISO}
                        todayRecord={todayRecord}
                        accountOwner={accountOwner}
                        onCheckInNow={handleCheckInNow}
                        onAfternoonCheckInNow={handleAfternoonCheckInNow}
                        onCheckOutNow={handleCheckOutNow}
                        onSaveTodayNote={handleSaveTodayNote}
                        onOpenLeaveModal={handleOpenLeaveToday}
                        onOpenEditToday={handleOpenEditToday}
                      />
                    </div>

                    <div className="xl:col-span-7 min-w-0">
                      <LogbookSection
                        records={records}
                        selectedMonth={selectedMonth}
                        onChangeMonth={setSelectedMonth}
                        onAddEntry={handleOpenAddModal}
                        onEditEntry={handleOpenEditModal}
                        onDeleteEntry={handleDeleteRecord}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile App-Style Single-Focus Tabs with Horizontal Swipe Navigation */}
          <div
            className="md:hidden space-y-4"
            onTouchStart={handleMobileTouchStart}
            onTouchEnd={handleMobileTouchEnd}
          >
            <AnimatePresence mode="wait">
              {activeView === 'today' && (
                <motion.div
                  key="mobile-today"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4"
                >
                  <CosmicTodayCalendarCard
                    records={records}
                    selectedMonth={selectedMonth}
                    todayISO={todayISO}
                    onChangeMonth={setSelectedMonth}
                    onSelectDate={handleSelectMiniCalendarDate}
                    onOpenFullCalendar={() => handleSelectView('calendar')}
                  />

                  <TodayConsole
                    todayISO={todayISO}
                    todayRecord={todayRecord}
                    accountOwner={accountOwner}
                    onCheckInNow={handleCheckInNow}
                    onAfternoonCheckInNow={handleAfternoonCheckInNow}
                    onCheckOutNow={handleCheckOutNow}
                    onSaveTodayNote={handleSaveTodayNote}
                    onOpenLeaveModal={handleOpenLeaveToday}
                    onOpenEditToday={handleOpenEditToday}
                  />

                  <MonthlySummaryStrip summary={monthlySummary} />
                </motion.div>
              )}

              {activeView === 'history' && (
                <motion.div
                  key="mobile-history"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                >
                  <LogbookSection
                    records={records}
                    selectedMonth={selectedMonth}
                    onChangeMonth={setSelectedMonth}
                    onAddEntry={handleOpenAddModal}
                    onEditEntry={handleOpenEditModal}
                    onDeleteEntry={handleDeleteRecord}
                  />
                </motion.div>
              )}

              {activeView === 'calendar' && (
                <motion.div
                  key="mobile-calendar"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                >
                  <KhmerHolidayCalendarView
                    records={records}
                    selectedMonth={selectedMonth}
                    todayISO={todayISO}
                    onChangeMonth={setSelectedMonth}
                    onOpenAddEntryForDate={handleOpenAddEntryForDate}
                    onEditEntry={handleOpenEditModal}
                  />
                </motion.div>
              )}

              {activeView === 'report' && (
                <motion.div
                  key="mobile-report"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                >
                  <MonthlyAnalyticsView
                    records={records}
                    selectedMonth={selectedMonth}
                    summary={monthlySummary}
                    onChangeMonth={setSelectedMonth}
                    onExportCsv={handleExportCsv}
                    onCopySummary={handleCopyMonthlySummary}
                    onPrintReport={handlePrintReport}
                    onAddEntry={handleOpenAddModal}
                    onEditEntry={handleOpenEditModal}
                    onDeleteEntry={handleDeleteRecord}
                  />
                </motion.div>
              )}

              {activeView === 'community' && (
                <motion.div
                  key="mobile-community"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CommunityProfilesView
                    isAuthenticated={Boolean(user && user.emailVerified)}
                    currentUid={user?.uid ?? null}
                    ownerPhotoURL={ownerPhotoURL}
                    myPublicProfile={myPublicProfile}
                    profiles={publicProfiles}
                    isLoading={isDirectoryLoading}
                    onSelectProfile={setShowcaseProfile}
                    onOpenCustomizeProfile={() => setIsEditNameOpen(true)}
                    onSignIn={handleSignIn}
                  />
                </motion.div>
              )}

              {activeView === 'account' && (
                <motion.div
                  key="mobile-account"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                >
                  <MobileAccountView
                    user={user}
                    displayNameOverride={accountOwner}
                    ownerPhotoURL={ownerPhotoURL}
                    publicProfile={myPublicProfile}
                    onlineCount={onlineProfilesCount}
                    authReady={authReady}
                    isDark={isDark}
                    recordsCount={records.length}
                    selectedMonth={selectedMonth}
                    hasPasswordLinked={hasPasswordLinked}
                    isCreator={isCreator}
                    onSignIn={handleSignIn}
                    onOpenPasswordSignIn={() => setGuestMode(false)}
                    onOpenLinkPassword={() => setIsLinkPasswordOpen(true)}
                    onSignOut={handleSignOut}
                    onOpenEditName={() => setIsEditNameOpen(true)}
                    onOpenCommunity={() => handleSelectView('community')}
                    onViewOwnShowcase={() =>
                      myPublicProfile && setShowcaseProfile(myPublicProfile)
                    }
                    onToggleTheme={handleToggleTheme}
                    onExportCsv={handleExportCsv}
                    onOpenBackup={() => setIsBackupOpen(true)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        <footer className="hidden md:block cosmic-glass border-t border-slate-200/70 dark:border-sky-400/15 py-4 transition-colors duration-200">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-sky-200/70">
            <span>កំណត់ត្រាវត្តមានប្រចាំថ្ងៃ</span>
            <span className="font-mono tabular-nums">{APP_VERSION}</span>
          </div>
        </footer>

        <MobileBottomNav
          activeView={activeView}
          onSelectView={handleSelectView}
          onAddEntry={handleOpenAddModal}
        />

        <RecordModal
          isOpen={modalState.isOpen}
          initialDate={modalState.initialDate}
          initialType={modalState.initialType}
          initialLeaveCategory={modalState.initialLeaveCategory}
          initialNote={modalState.initialNote}
          existingRecord={modalState.editingRecord}
          allRecords={records}
          onClose={() =>
            setModalState((prev) => ({
              ...prev,
              isOpen: false,
              initialLeaveCategory: undefined,
              initialNote: undefined,
              editingRecord: undefined,
            }))
          }
          onSave={handleSaveModalRecord}
        />

        <BackupModal
          isOpen={isBackupOpen}
          records={records}
          onClose={() => setIsBackupOpen(false)}
          onImportRecords={handleImportRecords}
          onClearAll={handleClearAll}
          onShowToast={showToast}
        />

        <CustomProfileModal
          isOpen={isEditNameOpen}
          isCreator={isCreator}
          ownerPhotoURL={ownerPhotoURL}
          googlePhotoURL={user?.photoURL}
          currentName={accountOwner || ''}
          publicProfile={myPublicProfile}
          onClose={() => setIsEditNameOpen(false)}
          onSaveProfile={handleSaveCustomProfile}
        />

        <ProfileShowcaseModal
          profile={activeShowcaseProfile}
          currentUid={user?.uid ?? null}
          ownerPhotoURL={ownerPhotoURL}
          onClose={() => setShowcaseProfile(null)}
          onEditOwnProfile={() => setIsEditNameOpen(true)}
        />

        <LinkPasswordModal
          isOpen={isLinkPasswordOpen}
          email={user?.email || ''}
          onClose={() => setIsLinkPasswordOpen(false)}
          onLinkPassword={handleLinkPassword}
        />

        <KeyboardShortcutsModal
          isOpen={isShortcutsOpen}
          onClose={() => setIsShortcutsOpen(false)}
        />

        <CheckInCelebration celebration={celebration} />

        <OfflineIndicator />

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>

      <PrintableReportSheet
        records={records}
        selectedMonth={selectedMonth}
        summary={monthlySummary}
        ownerName={accountOwner}
        ownerEmail={user?.email}
      />
    </MotionConfig>
  );
}
