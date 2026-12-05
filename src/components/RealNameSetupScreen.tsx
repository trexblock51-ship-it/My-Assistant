import type { User } from 'firebase/auth';
import { ArrowRight, LogOut, UserCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface RealNameSetupScreenProps {
  user: User;
  suggestedName: string;
  onSaveRealName: (realName: string) => Promise<void>;
  onSwitchAccount: () => void;
}

export function RealNameSetupScreen({
  user,
  suggestedName,
  onSaveRealName,
  onSwitchAccount,
}: RealNameSetupScreenProps) {
  const [fullName, setFullName] = useState<string>(suggestedName);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFullName(suggestedName);
  }, [suggestedName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fullName.trim();
    if (trimmed.length < 2) {
      setError('សូមបញ្ចូលឈ្មោះពិតយ៉ាងតិច ២ តួអក្សរ មុនពេលប្រើប្រាស់។');
      return;
    }
    if (trimmed.length > 120) {
      setError('ឈ្មោះវែងពេក (អតិបរមា ១២០ តួអក្សរ)។');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSaveRealName(trimmed);
    } catch {
      setError('មិនអាចរក្សាទុកឈ្មោះបានទេ សូមសាកល្បងម្តងទៀត។');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-[100dvh] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] flex flex-col cosmic-canvas text-slate-900 dark:text-slate-100 transition-colors duration-200">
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
          onClick={onSwitchAccount}
          className="inline-flex items-center gap-1.5 px-3 min-h-[40px] text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-200 cosmic-subcard hover:border-sky-400/45 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>ប្តូរគណនី Gmail</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md cosmic-glass rounded-3xl p-6 sm:p-8 space-y-6 transition-colors duration-200"
        >
          {/* Connected Gmail Identity */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl cosmic-subcard">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.email || 'Gmail'}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full border border-slate-200 dark:border-slate-700 shrink-0 object-cover"
              />
            ) : (
              <span className="w-11 h-11 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center font-semibold shrink-0">
                {(user.email || 'G').charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                បានភ្ជាប់គណនី Gmail រួចរាល់
              </div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                {user.email}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-blue-700 dark:text-blue-400 text-sm font-semibold">
              <UserCheck className="w-4 h-4 shrink-0" />
              <span>ជំហានចុងក្រោយសម្រាប់អ្នកប្រើប្រាស់ថ្មី</span>
            </div>
            <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-slate-50 leading-snug">
              សូមបញ្ចូលឈ្មោះពិតរបស់អ្នក
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
              ដាក់ឈ្មោះពេញពិតប្រាកដរបស់អ្នកមុនពេលប្រើប្រាស់ ដើម្បីងាយស្រួលសម្គាល់ម្ចាស់កំណត់ត្រាវត្តមាន និងរបាយការណ៍។
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="real-name-input"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              ឈ្មោះពិត (ភាសាខ្មែរ ឬអង់គ្លេស)
            </label>
            <div className="relative">
              <input
                id="real-name-input"
                type="text"
                autoFocus
                maxLength={120}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="ឧទាហរណ៍៖ សុខ វិបុល ឬ Sok Vibol"
                className="w-full pl-4 pr-11 py-3 min-h-[50px] text-base bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
              />
              {fullName.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFullName('')}
                  aria-label="សម្អាតឈ្មោះ"
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[38px] min-h-[38px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {error && (
              <p className="text-sm text-rose-700 dark:text-rose-400 font-medium" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full min-h-[50px] flex items-center justify-center gap-2 px-5 py-3 text-[15px] font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-2xl transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            <span>
              {isSaving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកឈ្មោះ និងចូលប្រើប្រាស់'}
            </span>
            {!isSaving && <ArrowRight className="w-4 h-4 shrink-0" />}
          </button>
        </form>
      </main>
    </div>
  );
}
