import type { User } from 'firebase/auth';
import {
  ChevronDown,
  Crown,
  Download,
  Keyboard,
  KeyRound,
  LogIn,
  LogOut,
  Moon,
  Sparkles,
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
    'ភ្ញៀវ';
  const shortLabel = userLabel.split(/\s+/)[0] || userLabel;
  const effectivePhotoURL =
    ownerPhotoURL !== undefined ? ownerPhotoURL : user?.photoURL || null;
  const isReportView = activeView === 'report';
  const isCalendarView = activeView === 'calendar';
  const isCommunityView = activeView === 'community';
  const isHomeView = !isReportView && !isCalendarView && !isCommunityView;

  return (
    <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] transition-colors duration-200">
      {/* Mobile Floating Frosted Pill Header */}
      <div className="md:hidden px-3 pt-2.5 pb-1">
        <div className="cosmic-glass rounded-full px-3 py-1.5 flex items-center justify-between gap-2">
          {authReady && user ? (
            <button
              type="button"
              onClick={() => onSelectView('account')}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-full pr-1"
            >
              <ProfileAvatar
                photoURL={effectivePhotoURL}
                label={userLabel}
                size="sm"
                isCreator={isCreator}
                frame={publicProfile?.avatarFrame}
                sticker={publicProfile?.avatarSticker}
              />
              <div className="min-w-0 leading-tight">
                <div
                  className={`text-sm font-display font-bold truncate ${
                    isCreator
                      ? 'text-luxury-gold'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {userLabel}
                </div>
                <div className="text-[10px] text-sky-600 dark:text-sky-300/80 font-medium truncate">
                  សូមស្វាគមន៍!
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectView('today')}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-full px-1"
            >
              <span className="w-8 h-8 rounded-full cosmic-tile-active flex items-center justify-center text-white text-xs font-bold shrink-0">
                វ
              </span>
              <div className="min-w-0 leading-tight">
                <div className="text-sm font-display font-bold text-slate-900 dark:text-white truncate">
                  វត្តមាន
                </div>
                <div className="text-[10px] text-sky-600 dark:text-sky-300/80 font-medium truncate">
                  សូមស្វាគមន៍!
                </div>
              </div>
            </button>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            {authReady && (
              user ? (
                <>
                  <button
                    type="button"
                    onClick={() => onSelectView('community')}
                    aria-label="Hort Chou Jewelry — សហគមន៍"
                    title="Hort Chou Jewelry — សហគមន៍"
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      isCommunityView
                        ? 'cosmic-tile-active text-white'
                        : 'cosmic-subcard text-slate-700 dark:text-sky-200 hover:border-sky-400/50'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenEditName}
                    className="inline-flex items-center gap-1.5 pl-2 pr-2.5 py-1.5 min-h-[38px] rounded-full cosmic-subcard text-xs font-semibold text-slate-800 dark:text-amber-200 max-w-[110px] cursor-pointer hover:border-sky-400/40 transition-colors"
                    title="កំណត់រចនាបទ Profile"
                  >
                    {isCreator ? (
                      <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0 fill-amber-400/30" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-sky-500 dark:text-sky-300 shrink-0" />
                    )}
                    <span className="truncate">{shortLabel}</span>
                    <ChevronDown className="w-3 h-3 opacity-70 shrink-0" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-full cosmic-tile-active text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>ចូល Gmail</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
              title={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full cosmic-subcard text-slate-700 dark:text-sky-200 hover:border-sky-400/50 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop 3-Zone Frosted Sapphire Bar */}
      <div className="hidden md:block cosmic-glass border-b border-slate-200/80 dark:border-sky-400/15">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectView('today')}
            className="flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
          >
            <span className="w-8 h-8 rounded-xl cosmic-tile-active flex items-center justify-center text-white text-sm font-bold shadow-[0_0_16px_rgba(37,99,235,0.45)]">
              វ
            </span>
            <span>វត្តមាន</span>
          </button>

          <nav
            aria-label="ម៉ឺនុយចម្បង"
            className="flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => onSelectView('today')}
              className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isHomeView
                  ? 'text-blue-700 dark:text-white font-semibold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>ទំព័រដើម</span>
              {isHomeView && (
                <motion.span
                  layoutId="desktop-nav-underline"
                  transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                  className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-600 dark:bg-sky-400 rounded-full"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelectView('calendar')}
              className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isCalendarView
                  ? 'text-blue-700 dark:text-white font-semibold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>ប្រតិទិន</span>
              {isCalendarView && (
                <motion.span
                  layoutId="desktop-nav-underline"
                  transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                  className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-600 dark:bg-sky-400 rounded-full"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelectView('report')}
              className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isReportView
                  ? 'text-blue-700 dark:text-white font-semibold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>របាយការណ៍ប្រចាំខែ</span>
              {isReportView && (
                <motion.span
                  layoutId="desktop-nav-underline"
                  transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                  className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-600 dark:bg-sky-400 rounded-full"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelectView('community')}
              className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isCommunityView
                  ? 'text-blue-700 dark:text-white font-semibold'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>សហគមន៍</span>
              {isCommunityView && (
                <motion.span
                  layoutId="desktop-nav-underline"
                  transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                  className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-600 dark:bg-sky-400 rounded-full"
                />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenBackup}
              className="py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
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
                    onClick={onOpenEditName}
                    className="flex items-center gap-2 px-2.5 py-1 rounded-full cosmic-subcard hover:border-sky-400/45 text-[13px] max-w-[205px] transition-colors cursor-pointer text-slate-700 dark:text-slate-100"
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
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 h-10 rounded-xl border border-amber-300/60 dark:border-amber-500/35 bg-amber-50/90 dark:bg-amber-950/40 text-xs font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 h-10 rounded-xl cosmic-subcard text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-400/45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span className="hidden lg:inline">ចាកចេញ</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-1.5 px-3 h-10 rounded-xl cosmic-subcard text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-sky-400/45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-4 h-4 shrink-0 text-blue-600 dark:text-sky-400" />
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
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl cosmic-subcard text-slate-700 dark:text-slate-200 hover:border-sky-400/45 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
              title={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl cosmic-subcard text-slate-700 dark:text-sky-200 hover:border-sky-400/45 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white cosmic-tile-active rounded-xl transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>ទាញយក CSV</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
