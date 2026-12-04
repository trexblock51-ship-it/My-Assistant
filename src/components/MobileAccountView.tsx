import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  ChevronRight,
  Cloud,
  Database,
  Download,
  KeyRound,
  LogIn,
  LogOut,
  Moon,
  Pencil,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import type { PublicProfile } from '../types/profile';
import { CREATOR_BANNER_GIF_URL } from '../utils/creator';
import { APP_VERSION, formatKhmerMonthYear } from '../utils/time';
import { ProfileAvatar } from './ProfileAvatar';
import { PWAInstallButton } from './PWAInstallButton';

interface MobileAccountViewProps {
  user: User | null;
  displayNameOverride?: string | null;
  ownerPhotoURL?: string | null;
  publicProfile?: PublicProfile | null;
  onlineCount?: number;
  authReady: boolean;
  isDark: boolean;
  recordsCount: number;
  selectedMonth: string;
  hasPasswordLinked?: boolean;
  isCreator?: boolean;
  onSignIn: () => void;
  onOpenPasswordSignIn?: () => void;
  onOpenLinkPassword?: () => void;
  onSignOut: () => void;
  onOpenEditName: () => void;
  onOpenCommunity?: () => void;
  onViewOwnShowcase?: () => void;
  onToggleTheme: () => void;
  onExportCsv: () => void;
  onOpenBackup: () => void;
}

export function MobileAccountView({
  user,
  displayNameOverride,
  ownerPhotoURL,
  publicProfile,
  authReady,
  isDark,
  recordsCount,
  selectedMonth,
  hasPasswordLinked = false,
  isCreator = false,
  onSignIn,
  onOpenPasswordSignIn,
  onOpenLinkPassword,
  onSignOut,
  onOpenEditName,
  onOpenCommunity,
  onViewOwnShowcase,
  onToggleTheme,
  onExportCsv,
  onOpenBackup,
}: MobileAccountViewProps) {
  const userLabel =
    publicProfile?.displayName ||
    displayNameOverride ||
    user?.displayName ||
    user?.email ||
    'គណនី Google';
  const effectivePhotoURL =
    ownerPhotoURL !== undefined ? ownerPhotoURL : user?.photoURL || null;

  return (
    <section
      aria-label="គណនី និងការកំណត់"
      className="md:hidden space-y-4"
    >
      {/* Account Status Card */}
      <div
        className={`relative overflow-hidden rounded-2xl transition-colors duration-200 ${
          authReady && user && isCreator
            ? 'p-[1.5px] bg-amber-300/60 dark:bg-indigo-500/40 shadow-md shadow-amber-500/15 dark:shadow-indigo-500/20'
            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4'
        }`}
      >
        {authReady && user && isCreator && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-140%] animate-perimeter-orbit-slow"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, rgba(245, 158, 11, 0.95) 26deg, rgba(254, 243, 199, 1) 48deg, rgba(56, 189, 248, 0.9) 78deg, transparent 125deg, transparent 180deg, rgba(56, 189, 248, 0.78) 210deg, rgba(251, 191, 36, 0.95) 246deg, rgba(254, 243, 199, 1) 268deg, transparent 315deg)',
            }}
          />
        )}
        <div
          className={
            authReady && user && isCreator
              ? 'relative z-10 bg-white dark:bg-slate-900 rounded-[calc(1rem-1.5px)] p-5 space-y-4 overflow-hidden'
              : 'contents'
          }
        >
        {authReady && user ? (
          <>
            {isCreator && (
              <div className="relative -mx-5 -mt-5 mb-1 h-24 overflow-hidden bg-slate-950">
                <img
                  src={CREATOR_BANNER_GIF_URL}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-card-sheen"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2 left-[24%] w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_6px_rgba(251,191,36,0.9)] animate-floating-mote"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-[54%] w-1 h-1 rounded-full bg-sky-200 shadow-[0_0_6px_rgba(56,189,248,0.9)] animate-floating-mote"
                  style={{ animationDelay: '-1.3s' }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2 right-[20%] w-1.5 h-1.5 rounded-full bg-yellow-100 shadow-[0_0_6px_rgba(254,243,199,0.9)] animate-floating-mote"
                  style={{ animationDelay: '-2.5s' }}
                />
              </div>
            )}
            <div
              className={`relative z-10 flex items-center gap-3.5 ${
                isCreator ? '-mt-9' : ''
              }`}
            >
              <ProfileAvatar
                photoURL={effectivePhotoURL}
                label={userLabel}
                size="lg"
                isCreator={isCreator}
                frame={publicProfile?.avatarFrame}
                sticker={publicProfile?.avatarSticker}
              />
              <div className="min-w-0 flex-1">
                <div
                  className={`font-display font-bold text-base truncate ${
                    isCreator
                      ? 'text-luxury-gold'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {userLabel}
                </div>
                {publicProfile?.department && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {publicProfile.department}
                  </div>
                )}
                {user.email && (
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {user.email}
                  </div>
                )}
                <div className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-1">
                  <Cloud className="w-3.5 h-3.5 shrink-0" />
                  <span>ACTIVE</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenEditName}
                aria-label="កំណត់រចនាបទ Profile"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>

            {publicProfile?.bio && (
              <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3.5 py-2.5 leading-relaxed">
                {publicProfile.bio}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenEditName}
                className="min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>កែប្រែ Profile</span>
              </button>
              {onViewOwnShowcase && publicProfile && (
                <button
                  type="button"
                  onClick={onViewOwnShowcase}
                  className="min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
                >
                  <span>មើល Profile ខ្ញុំ</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200/80 dark:border-rose-900/60 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>ចាកចេញពីគណនី</span>
            </button>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                  គណនី Google / Gmail
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  ចូលគណនីដើម្បីបញ្ចូលឈ្មោះពិត និងរក្សាទុកទិន្នន័យលើ Cloud រវាងទូរស័ព្ទ និងកុំព្យូទ័រ។
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={onSignIn}
                disabled={!authReady}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>ចូលរហ័សដោយ Google</span>
              </button>

              {onOpenPasswordSignIn && (
                <button
                  type="button"
                  onClick={onOpenPasswordSignIn}
                  disabled={!authReady}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                >
                  <KeyRound className="w-4 h-4 shrink-0 text-blue-700 dark:text-blue-400" />
                  <span>ចូលដោយ Gmail និងពាក្យសម្ងាត់</span>
                </button>
              )}
            </div>
          </>
        )}
        </div>
      </div>

      {/* Tools & Settings Rows */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden transition-colors duration-200">
        {authReady && user && onOpenCommunity && (
          <button
            type="button"
            onClick={onOpenCommunity}
            className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Hort Chou Jewelry
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Designer community
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
          </button>
        )}

        {authReady && user && user.email && (
          hasPasswordLinked ? (
            <div className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-4 text-left">
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    បង្កើត ពាក្យសម្ងាត់ Login
                  </div>
                </div>
              </div>
            </div>
          ) : (
            onOpenLinkPassword && (
              <button
                type="button"
                onClick={onOpenLinkPassword}
                className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      កំណត់ពាក្យសម្ងាត់ (Login គ្រប់ Device)
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      ប្រើ Gmail + ពាក្យសម្ងាត់លើ iPhone / Brave / គ្រប់ម៉ាស៊ីន
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
              </button>
            )
          )
        )}

        <PWAInstallButton variant="row" />

        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </div>
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                ប្តូរពន្លឺ / ងងឹត
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                បច្ចុប្បន្ន៖ {isDark ? 'ផ្ទៃងងឹត (Dark)' : 'ផ្ទៃភ្លឺ (Light)'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onExportCsv}
          className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                ទាញយករបាយការណ៍ CSV
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                សម្រាប់{formatKhmerMonthYear(selectedMonth)} (បើកក្នុង Excel)
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenBackup}
          className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                បម្រុងទុក និងស្តារទិន្នន័យ (JSON)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                មាន {recordsCount} កំណត់ត្រាសរុប
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
        </button>
      </div>

      {/* Version Info */}
      <div className="px-2 pt-1 text-center text-xs text-slate-500 dark:text-slate-400">
        <p className="font-mono tabular-nums">{APP_VERSION}</p>
      </div>
    </section>
  );
}
