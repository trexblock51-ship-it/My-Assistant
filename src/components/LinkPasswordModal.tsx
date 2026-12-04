import { Eye, EyeOff, KeyRound, ShieldAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface LinkPasswordModalProps {
  isOpen: boolean;
  email: string;
  onClose: () => void;
  onLinkPassword: (password: string, forceReauth?: boolean) => Promise<void>;
}

export function LinkPasswordModal({
  isOpen,
  email,
  onClose,
  onLinkPassword,
}: LinkPasswordModalProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [needsReauth, setNeedsReauth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setNeedsReauth(false);
    setError(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validatePasswords = (): boolean => {
    if (password.length < 6) {
      setError('ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ។');
      return false;
    }
    if (password !== confirmPassword) {
      setError('ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ។');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePasswords()) return;

    setError(null);
    setIsSaving(true);
    try {
      await onLinkPassword(password, false);
      onClose();
    } catch (err) {
      if (err instanceof Error && err.name === 'RequiresRecentLoginError') {
        setNeedsReauth(true);
        setError(null);
      } else {
        const msg = err instanceof Error ? err.message : '';
        setError(msg || 'មិនអាចកំណត់ពាក្យសម្ងាត់បានទេ សូមសាកល្បងម្តងទៀត។');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleReauthAndSave = async () => {
    if (!validatePasswords()) return;

    setError(null);
    setIsSaving(true);
    try {
      await onLinkPassword(password, true);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg || 'មិនអាចបញ្ជាក់គណនី Google បានទេ សូមសាកល្បងម្តងទៀត។');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-password-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md max-h-[88dvh] flex flex-col shadow-xl overflow-hidden overscroll-contain animate-sheet-up">
        <div
          className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3 mb-1 shrink-0 sm:hidden"
          aria-hidden="true"
        />

        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0" />
            <h2
              id="link-password-modal-title"
              className="text-base sm:text-lg font-display font-semibold text-slate-900 dark:text-slate-100"
            >
              កំណត់ពាក្យសម្ងាត់សម្រាប់គ្រប់ Device
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="បិទ"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6"
        >
          <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">
            បង្កើតពាក្យសម្ងាត់ភ្ជាប់ជាមួយគណនី{' '}
            <strong className="text-slate-900 dark:text-slate-100 font-medium">{email}</strong>{' '}
            ដើម្បីអាចចូលប្រើទិន្នន័យដដែលនេះបានលើ iPhone, Brave, Telegram ឬឧបករណ៍ណាក៏ដោយ ទោះមិនបាច់បើក Google Popup។
          </p>

          <div className="space-y-1.5">
            <label
              htmlFor="link-new-password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              ពាក្យសម្ងាត់ថ្មី (យ៉ាងតិច ៦ តួអក្សរ)
            </label>
            <div className="relative">
              <input
                id="link-new-password"
                type={showPassword ? 'text' : 'password'}
                autoFocus
                minLength={6}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                  if (needsReauth) setNeedsReauth(false);
                }}
                placeholder="បញ្ចូលពាក្យសម្ងាត់"
                className="w-full pl-4 pr-11 py-3 min-h-[48px] text-base bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'លាក់ពាក្យសម្ងាត់' : 'បង្ហាញពាក្យសម្ងាត់'}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[38px] min-h-[38px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="link-confirm-password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              បញ្ជាក់ពាក្យសម្ងាត់ម្តងទៀត
            </label>
            <input
              id="link-confirm-password"
              type={showPassword ? 'text' : 'password'}
              minLength={6}
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError(null);
                if (needsReauth) setNeedsReauth(false);
              }}
              placeholder="វាយពាក្យសម្ងាត់ដដែលម្តងទៀត"
              className="w-full px-4 py-3 min-h-[48px] text-base bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
            />
          </div>

          {needsReauth && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                គណនី Google របស់អ្នកបានចូលយូរហើយ — សូមចុចប៊ូតុងខាងក្រោមដើម្បីបញ្ជាក់ Google ម្តងទៀត រួចពាក្យសម្ងាត់នឹងរក្សាទុកភ្លាម។
              </span>
            </div>
          )}

          {error && (
            <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-400 font-medium leading-relaxed" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              បោះបង់
            </button>
            {needsReauth ? (
              <button
                type="button"
                onClick={handleReauthAndSave}
                disabled={isSaving}
                className="w-full sm:w-auto px-5 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 rounded-xl sm:rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSaving ? 'កំពុងបញ្ជាក់ និងរក្សាទុក...' : 'បញ្ជាក់ Google និងរក្សាទុក'}
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSaving}
                className="w-full sm:w-auto px-5 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl sm:rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSaving ? 'កំពុងភ្ជាប់ពាក្យសម្ងាត់...' : 'រក្សាទុកពាក្យសម្ងាត់'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
