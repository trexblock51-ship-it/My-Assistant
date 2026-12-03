import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Moon,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { isInAppBrowser, isIOSDevice } from '../utils/browserEnv';
import { formatTime12h, LUNCH_END_TIME, LUNCH_START_TIME, WORK_END_TIME, WORK_START_TIME } from '../utils/time';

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
  onCopyAppLink: () => void;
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
  onCopyAppLink,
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
    <div className="min-h-[100dvh] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Minimal Top Bar */}
      <header className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <span className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
          កំណត់ត្រាវត្តមាន
        </span>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
          title={isDark ? 'ប្តូរទៅផ្ទៃភ្លឺ' : 'ប្តូរទៅផ្ទៃងងឹត'}
          className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 transition-colors duration-200">
          <div className="space-y-2.5 text-center sm:text-left">
            <h1 className="text-2xl sm:text-[26px] font-display font-bold text-slate-900 dark:text-slate-50 leading-snug">
              ចូលប្រើដោយគណនី Gmail
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
              សម្រាប់សមាជិកថ្មី ឬម្ចាស់គណនី — ចូលតាម Google ឬប្រើ Gmail និងពាក្យសម្ងាត់ដើម្បីបើកទិន្នន័យដូចគ្នាលើគ្រប់ Device។
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800">
              <Cloud className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="text-sm space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  ១. ភ្ជាប់គណនី Gmail គ្រប់ឧបករណ៍
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  បើកប្រើទិន្នន័យដូចគ្នាទាំងលើទូរស័ព្ទ iPhone, Android និងកុំព្យូទ័រដោយស្វ័យប្រវត្តិ។
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800">
              <UserCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-sm space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  ២. បំពេញឈ្មោះពិតមុនប្រើប្រាស់
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  អ្នកប្រើប្រាស់ថ្មីនឹងត្រូវដាក់ឈ្មោះពិត ដើម្បីបង្ហាញលើកំណត់ត្រា និងរបាយការណ៍ប្រចាំខែ។
                </p>
              </div>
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
              className="w-full min-h-[50px] flex items-center justify-center gap-3 px-5 py-3 text-[15px] font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-2xl transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              <svg
                className="w-5 h-5 shrink-0 bg-white rounded-full p-0.5"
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
              <span>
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
              className="w-full min-h-[46px] flex items-center justify-between gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span>ចូលដោយ Gmail និងពាក្យសម្ងាត់ (ប្រើបានគ្រប់ Device)</span>
              </span>
              {showPasswordForm ? (
                <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </button>

            {showPasswordForm && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-3.5">
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium">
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
                        className="w-full pl-10 pr-3.5 py-2.5 min-h-[44px] text-sm sm:text-base bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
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
                          className="w-full pl-3.5 pr-11 py-2.5 min-h-[44px] text-sm sm:text-base bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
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

            {showIOSTip && (
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-slate-900 dark:text-slate-100">សម្រាប់ iPhone / Brave៖</strong>{' '}
                  បើប៊ូតុង Google បង្ហាញ «missing initial state» អ្នកអាចចូលដោយ <strong>Gmail + ពាក្យសម្ងាត់</strong> ខាងលើ ឬបិទ Brave Shields / ចម្លងតំណបើកក្នុង <strong>Safari</strong>។
                </p>
                <button
                  type="button"
                  onClick={onCopyAppLink}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>ចម្លងតំណដើម្បីបើកក្នុង Safari</span>
                </button>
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

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            ម៉ោងធ្វើការ {formatTime12h(WORK_START_TIME)} – {formatTime12h(WORK_END_TIME)} · សម្រាកថ្ងៃត្រង់{' '}
            {formatTime12h(LUNCH_START_TIME)} – {formatTime12h(LUNCH_END_TIME)}
          </div>
        </div>
      </main>
    </div>
  );
}
