import type { User } from 'firebase/auth';
import { LogOut, MailCheck, RefreshCw, Send } from 'lucide-react';
import { useState } from 'react';

interface EmailVerificationScreenProps {
  user: User;
  onResendVerification: () => Promise<void>;
  onCheckVerified: () => Promise<boolean>;
  onSwitchAccount: () => void;
}

export function EmailVerificationScreen({
  user,
  onResendVerification,
  onCheckVerified,
  onSwitchAccount,
}: EmailVerificationScreenProps) {
  const [isChecking, setIsChecking] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleCheck = async () => {
    setIsChecking(true);
    setStatusMessage(null);
    try {
      const verified = await onCheckVerified();
      if (!verified) {
        setStatusMessage(
          'មិនទាន់ឃើញការបញ្ជាក់នៅឡើយទេ — សូមបើកប្រអប់សំបុត្រ Gmail របស់អ្នក រួចចុចលើតំណ Verify ជាមុនសិន។'
        );
      }
    } finally {
      setIsChecking(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setStatusMessage(null);
    try {
      await onResendVerification();
      setStatusMessage('បានផ្ញើអ៊ីមែលបញ្ជាក់ថ្មីទៅកាន់ប្រអប់សំបុត្រ Gmail របស់អ្នករួចរាល់ (សូមពិនិត្យ Inbox ឬ Spam)។');
    } catch {
      setStatusMessage('មិនអាចផ្ញើអ៊ីមែលបញ្ជាក់ម្តងទៀតបានទេ សូមរង់ចាំមួយភ្លែតរួចសាកល្បងវិញ។');
    } finally {
      setIsResending(false);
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
          <span>ប្តូរគណនី</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-md cosmic-glass rounded-3xl p-6 sm:p-8 space-y-6 transition-colors duration-200">
          <div className="w-12 h-12 rounded-2xl cosmic-tile-active text-white flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.45)]">
            <MailCheck className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-slate-50 leading-snug">
              សូមបញ្ជាក់អ៊ីមែល Gmail របស់អ្នក
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
              យើងបានផ្ញើតំណបញ្ជាក់ទៅកាន់{' '}
              <strong className="text-slate-900 dark:text-slate-100 font-medium">
                {user.email}
              </strong>
              ។ សូមចុចលើតំណនោះដើម្បីការពារសុវត្ថិភាពទិន្នន័យ រួចចុចប៊ូតុងខាងក្រោម។
            </p>
          </div>

          {statusMessage && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-900/60 text-xs sm:text-[13px] text-blue-900 dark:text-blue-200 leading-relaxed"
            >
              {statusMessage}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleCheck}
              disabled={isChecking || isResending}
              className="w-full min-h-[50px] flex items-center justify-center gap-2 px-5 py-3 text-[15px] font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-2xl transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${isChecking ? 'animate-spin' : ''}`} />
              <span>
                {isChecking ? 'កំពុងពិនិត្យ...' : 'ខ្ញុំបានបញ្ជាក់អ៊ីមែលរួចហើយ'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResend}
              disabled={isChecking || isResending}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>
                {isResending ? 'កំពុងផ្ញើ...' : 'ផ្ញើអ៊ីមែលបញ្ជាក់ម្តងទៀត'}
              </span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
