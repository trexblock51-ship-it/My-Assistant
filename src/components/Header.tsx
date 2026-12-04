import type { User } from 'firebase/auth';
import {
  Download,
  Keyboard,
  KeyRound,
  LogIn,
  LogOut,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { AppView } from '../types/attendance';
import type { PublicProfile } from '../types/profile';
import { ProfileAvatar } from './ProfileAvatar';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeView: AppView;
  isDark: boolean;
  user: User | null;
  displayNameOverride?: string | null;
  ownerPhotoURL?: string | null;
  publicProfile?: PublicProfile | null;
  authReady: boolean;
  hasPasswordLinked?: boolean;
  isCreator?: boolean;
  onToggleTheme: () => void;
  onSelectView: (view: AppView) => void;
  onOpenBackup: () => void;
  onOpenEditName: () => void;
  onOpenLinkPassword?: () => void;
  onOpenShortcuts: () => void;
  onExportCsv: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  activeView,
  isDark,
  user,
  displayNameOverride,
  ownerPhotoURL,
  publicProfile,
  authReady,
  hasPasswordLinked = false,
  isCreator = false,
  onToggleTheme,
  onSelectView,
  onOpenBackup,
  onOpenEditName,
  onOpenLinkPassword,
  onOpenShortcuts,
  onExportCsv,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const userLabel =
    publicProfile?.displayName ||
    displayNameOverride ||
    user?.displayName ||
    user?.email ||
    '';
  const effectivePhotoURL =
    ownerPhotoURL !== undefined ? ownerPhotoURL : user?.photoURL || null;
  const isReportView = activeView === 'report';
  const isCalendarView = activeView === 'calendar';
  const isCommunityView = activeView === 'community';
  const isHomeView = !isReportView && !isCalendarView && !isCommunityView;

  return (
    <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => onSelectView('today')}
          className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          វត្តមាន
        </button>

        <nav
          aria-label="ម៉ឺនុយចម្បង"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400"
        >
          <button
            type="button"
            onClick={() => onSelectView('today')}
            className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isHomeView
                ? 'text-slate-900 dark:text-slate-100'
                : 'hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <span>ទំព័រដើម</span>
            {isHomeView && (
              <motion.span
                layoutId="desktop-nav-underline"
                transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-700 dark:bg-blue-400 rounded-full"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => onSelectView('calendar')}
            className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isCalendarView
                ? 'text-slate-900 dark:text-slate-100'
                : 'hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <span>ប្រតិទិន</span>
            {isCalendarView && (
              <motion.span
                layoutId="desktop-nav-underline"
                transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-700 dark:bg-blue-400 rounded-full"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => onSelectView('report')}
            className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isReportView
                ? 'text-slate-900 dark:text-slate-100'
                : 'hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <span>របាយការណ៍ប្រចាំខែ</span>
            {isReportView && (
              <motion.span
                layoutId="desktop-nav-underline"
                transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-700 dark:bg-blue-400 rounded-full"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => onSelectView('community')}
            className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isCommunityView
                ? 'text-slate-900 dark:text-slate-100'
                : 'hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <span>សហគមន៍</span>
            {isCommunityView && (
              <motion.span
                layoutId="desktop-nav-underline"
                transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-700 dark:bg-blue-400 rounded-full"
              />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenBackup}
            className="py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            បម្រុងទុកទិន្នន័យ
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {authReady && (
            user ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectView('community')}
                  aria-label="Hort Chou Jewelry — Designer community"
                  title="Hort Chou Jewelry — Designer community"
                  className={`md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                    isCommunityView
                      ? 'border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Users className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectView('account')}
                  className="md:hidden flex items-center gap-1.5 pr-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 max-w-[105px] sm:max-w-[155px] min-h-[40px] cursor-pointer"
                  title={user.email || userLabel}
                >
                  <ProfileAvatar
                    photoURL={effectivePhotoURL}
                    label={userLabel}
                    size="sm"
                    isCreator={isCreator}
                    frame={publicProfile?.avatarFrame}
                    sticker={publicProfile?.avatarSticker}
                  />
                  <span
                    className={`truncate ${
                      isCreator ? 'font-semibold text-luxury-gold' : 'font-medium'
                    }`}
                  >
                    {userLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onOpenEditName}
                  className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-[13px] max-w-[205px] transition-colors cursor-pointer text-slate-700 dark:text-slate-200"
                  title={`កំណត់រចនាបទ Profile (${user.email || userLabel})`}
                >
                  <ProfileAvatar
                    photoURL={effectivePhotoURL}
                    label={userLabel}
                    size="sm"
                    isCreator={isCreator}
                    frame={publicProfile?.avatarFrame}
                    sticker={publicProfile?.avatarSticker}
                  />
                  <span
                    className={`truncate ${
                      isCreator ? 'font-semibold text-luxury-gold' : 'font-medium'
                    }`}
                  >
                    {userLabel}
                  </span>
                </button>

                {user.email && !hasPasswordLinked && onOpenLinkPassword && (
                  <button
                    type="button"
                    onClick={onOpenLinkPassword}
                    aria-label="កំណត់ពាក្យសម្ងាត់សម្រាប់គ្រប់ Device"
                    title="កំណត់ពាក្យសម្ងាត់ដើម្បី Login លើ iPhone / Brave / គ្រប់ Device"
                    className="hidden md:inline-flex items-center justify-center gap-1.5 px-2.5 h-10 rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 text-xs font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 shrink-0" />
                    <span className="hidden xl:inline">កំណត់ Password</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label="ចាកចេញពីគណនី"
                  title="ចាកចេញពីគណនី"
                  className="hidden md:inline-flex items-center justify-center gap-1.5 px-2.5 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span className="hidden lg:inline">ចាកចេញ</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 px-3 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-4 h-4 shrink-0 text-blue-700 dark:text-blue-400" />
                <span>ចូល Gmail</span>
              </button>
            )
          )}

          <PWAInstallButton variant="header" />

          <button
            type="button"
            onClick={onOpenShortcuts}
            aria-label="ផ្លូវកាត់លើកុំព្យូទ័រ (?)"
            title="ផ្លូវកាត់លើកុំព្យូទ័រ (?)"
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Keyboard className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
            title={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>ទាញយក CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
