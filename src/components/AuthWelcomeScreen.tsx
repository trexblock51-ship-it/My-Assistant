import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Moon,
  Sun,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { isInAppBrowser, isIOSDevice } from '../utils/browserEnv';

type PasswordAuthMode = 'signin' | 'signup' | 'reset';

interface AuthWelcomeScreenProps {
  isDark: boolean;
  isSigningIn: boolean;
  localRecordsCount: number;
  signInError?: string | null;
  onToggleTheme: () => void;
  onSignIn: () => void;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onContinueWithoutLogin: () => void;
}

export function AuthWelcomeScreen({
  isDark,
  isSigningIn,
  localRecordsCount,
  signInError,
  onToggleTheme,
  onSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResetPassword,
  onContinueWithoutLogin,
}: AuthWelcomeScreenProps) {
  const showIOSTip = isIOSDevice() || isInAppBrowser();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [authMode, setAuthMode] = useState<PasswordAuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSentMessage, setResetSentMessage] = useState<string | null>(null);
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);

  useEffect(() => {
    if (signInError && showIOSTip) {
      setShowPasswordForm(true);
    }
  }, [signInError, showIOSTip]);

  const switchMode = (nextMode: PasswordAuthMode) => {
    setAuthMode(nextMode);
    setLocalError(null);
    setResetSentMessage(null);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setLocalError('សូមបញ្ចូលអាសយដ្ឋាន Gmail ឱ្យបានត្រឹមត្រូវ។');
      return;
    }
    if (authMode !== 'reset' && password.length < 6) {
      setLocalError('ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ។');
      return;
    }

    setLocalError(null);
    setResetSentMessage(null);
    setIsSubmittingEmail(true);
    try {
      if (authMode === 'signin') {
        await onEmailSignIn(trimmedEmail, password);
      } else if (authMode === 'signup') {
        await onEmailSignUp(trimmedEmail, password);
      } else {
        await onResetPassword(trimmedEmail);
        setResetSentMessage(
          `បានផ្ញើតំណកំណត់ពាក្យសម្ងាត់ថ្មីទៅ ${trimmedEmail} រួចរាល់ — សូមពិនិត្យ Inbox ឬ Spam។`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setLocalError(msg || 'មិនអាចដំណើរការបានទេ សូមសាកល្បងម្តងទៀត។');
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  const busy = isSigningIn || isSubmittingEmail;

  return (
    <div className="min-h-[100dvh] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] flex flex-col cosmic-canvas text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Minimal Top Bar */}
      <header className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl cosmic-tile-active flex items-center justify-center text-white text-sm font-bold shadow-[0_0_16px_rgba(37,99,235,0.45)]">
            វ
          </span>
          <span className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-white">
            កំណត់ត្រាវត្តមាន
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
          title={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full cosmic-subcard text-slate-700 dark:text-sky-200 hover:border-sky-400/50 transition-colors cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="relative w-full max-w-md">
          {/* Soft Luxury Gold & Ocean Blue ambient outer glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-[28px] bg-gradient-to-tr from-amber-400/20 via-sky-500/20 to-blue-600/20 dark:from-amber-400/25 dark:via-sky-400/20 dark:to-indigo-500/25 blur-xl opacity-85"
          />

          {/* Animated running perimeter light track */}
          <div className="relative rounded-3xl p-[1.5px] overflow-hidden bg-slate-200/80 dark:bg-slate-800/80 shadow-xl shadow-slate-900/5 dark:shadow-black/45">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-140%] animate-perimeter-orbit"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(217, 119, 6, 0.9) 24deg, rgba(254, 243, 199, 1) 46deg, rgba(56, 189, 248, 0.95) 76deg, rgba(2, 132, 199, 0.85) 104deg, transparent 145deg, transparent 180deg, rgba(56, 189, 248, 0.78) 210deg, rgba(251, 191, 36, 0.95) 246deg, rgba(254, 243, 199, 1) 268deg, transparent 315deg)',
              }}
            />

            <div className="relative z-10 w-full cosmic-glass rounded-[calc(1.5rem-1.5px)] p-6 sm:p-8 space-y-6 transition-colors duration-200">
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-3">
                <div className="w-12 h-12 rounded-2xl cosmic-tile-active flex items-center justify-center text-white font-display font-bold text-lg shadow-[0_0_24px_rgba(37,99,235,0.45)]">
                  វ
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-blue-600 dark:text-sky-300">
                    សូមស្វាគមន៍មកកាន់ប្រព័ន្ធវត្តមាន
                  </p>
                  <h1 className="text-2xl sm:text-[26px] font-display font-bold text-slate-900 dark:text-white leading-snug">
                    ចូលប្រើដោយគណនី Gmail
                  </h1>
                </div>
              </div>

          {localRecordsCount > 0 && (
            <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-900/60 text-xs sm:text-[13px] text-blue-900 dark:text-blue-200 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
              <span>
                មានកំណត់ត្រាក្នុងម៉ាស៊ីនស្រាប់ចំនួន{' '}
                <strong className="font-mono tabular-nums">{localRecordsCount} ថ្ងៃ</strong>{' '}
                — នឹងផ្ទេរទៅគណនី Gmail របស់អ្នកដោយស្វ័យប្រវត្តិ។
              </span>
            </div>
          )}

          {signInError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-xs sm:text-[13px] text-amber-900 dark:text-amber-200 leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>{signInError}</span>
            </div>
          )}

          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={onSignIn}
              disabled={busy}
              className="relative overflow-hidden w-full min-h-[50px] flex items-center justify-center gap-3 px-5 py-3 text-[15px] font-semibold text-white cosmic-tile-active rounded-2xl transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-cta-sheen"
              />
              <svg
                className="relative z-10 w-5 h-5 shrink-0 bg-white rounded-full p-0.5"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span className="relative z-10">
                {isSigningIn ? 'កំពុងភ្ជាប់គណនី Gmail...' : 'ចូលរហ័សដោយ Google'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPasswordForm((prev) => !prev);
                setLocalError(null);
                setResetSentMessage(null);
              }}
              aria-expanded={showPasswordForm}
              className="w-full min-h-[46px] flex items-center justify-between gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 cosmic-subcard hover:border-sky-400/45 rounded-2xl transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>ចូលដោយ Gmail និងពាក្យសម្ងាត់ (ប្រើបានគ្រប់ Device)</span>
              </span>
              {showPasswordForm ? (
                <ChevronUp className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              )}
            </button>

            {showPasswordForm && (
              <div className="p-4 rounded-2xl cosmic-subcard space-y-3.5">
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-sky-400/15 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className={`min-h-[34px] rounded-lg transition-colors cursor-pointer ${
                      authMode === 'signin'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    ចូលគណនី
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={`min-h-[34px] rounded-lg transition-colors cursor-pointer ${
                      authMode === 'signup'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    ចុះឈ្មោះថ្មី
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className={`min-h-[34px] rounded-lg transition-colors cursor-pointer ${
                      authMode === 'reset'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    ភ្លេចលេខសម្ងាត់
                  </button>
                </div>

                <form onSubmit={handleEmailSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="auth-email-input"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      អ៊ីមែល Gmail
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="auth-email-input"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (localError) setLocalError(null);
                        }}
                        placeholder="example@gmail.com"
                        className="w-full pl-10 pr-3.5 py-2.5 min-h-[44px] text-sm sm:text-base cosmic-subcard rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-sky-400 transition-colors"
                      />
                    </div>
                  </div>

                  {authMode !== 'reset' && (
                    <div className="space-y-1">
                      <label
                        htmlFor="auth-password-input"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        ពាក្យសម្ងាត់
                      </label>
                      <div className="relative">
                        <input
                          id="auth-password-input"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                          minLength={6}
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (localError) setLocalError(null);
                          }}
                          placeholder="យ៉ាងតិច ៦ តួអក្សរ"
                          className="w-full pl-3.5 pr-11 py-2.5 min-h-[44px] text-sm sm:text-base cosmic-subcard rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-sky-400 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'លាក់ពាក្យសម្ងាត់' : 'បង្ហាញពាក្យសម្ងាត់'}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {authMode === 'signin' && (
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      ប្រសិនបើអ្នកធ្លាប់ចូលតែប៊ូតុង Google ពីមុន សូមចូលតាម Google លើកុំព្យូទ័រ/Safari ម្តង រួចចុច «កំណត់ Password» ដើម្បីប្រើទិន្នន័យដដែលលើគ្រប់ Device។
                    </p>
                  )}

                  {localError && (
                    <p
                      role="alert"
                      className="text-xs text-rose-700 dark:text-rose-400 font-medium leading-relaxed"
                    >
                      {localError}
                    </p>
                  )}

                  {resetSentMessage && (
                    <p
                      role="status"
                      className="text-xs text-emerald-700 dark:text-emerald-400 font-medium leading-relaxed"
                    >
                      {resetSentMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full min-h-[46px] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingEmail
                      ? 'កំពុងដំណើរការ...'
                      : authMode === 'signin'
                        ? 'ចូលដោយ Gmail និងពាក្យសម្ងាត់'
                        : authMode === 'signup'
                          ? 'បង្កើតគណនី Gmail ថ្មី'
                          : 'ផ្ញើតំណកំណត់ពាក្យសម្ងាត់ថ្មី'}
                  </button>
                </form>
              </div>
            )}

            <button
              type="button"
              onClick={onContinueWithoutLogin}
              disabled={busy}
              className="w-full min-h-[44px] flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              ប្រើប្រាស់ក្នុងម៉ាស៊ីនសិន (មិនទាន់ Login)
            </button>
          </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
