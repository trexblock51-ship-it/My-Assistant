import { ChevronRight, Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'row';
  onInstalled?: () => void;
}

export function PWAInstallButton({
  variant = 'header',
  onInstalled,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        onInstalled?.();
      }
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  if (!isInstallable && !isIOS) {
    return null;
  }

  const label = isInstallable
    ? 'ដំឡើងជា App'
    : 'ដំឡើងលើ iOS';

  const iosGuideModal = showIOSGuide && (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setShowIOSGuide(false);
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md max-h-[88dvh] flex flex-col shadow-xl overflow-hidden animate-sheet-up overscroll-contain">
        <div
          className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3 mb-1 shrink-0 sm:hidden"
          aria-hidden="true"
        />

        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0" />
            <h2
              id="ios-install-guide-title"
              className="text-base sm:text-lg font-display font-semibold text-slate-900 dark:text-slate-100"
            >
              ដំឡើងកម្មវិធីលើ iPhone / iPad
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            aria-label="បិទ"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 text-sm overflow-y-auto flex-1 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6">
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            បើកតាម Safari រួចធ្វើតាម ៣ ជំហានខាងក្រោម ដើម្បីដំឡើងកម្មវិធីទៅលើ Home Screen ដូច App ពិតប្រាកដ៖
          </p>

          <ol className="space-y-3">
            <li className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800">
              <span className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
                <Share className="w-4 h-4" />
              </span>
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  ១. ចុចប៊ូតុង Share (ចែករំលែក)
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  រករូបសញ្ញាប្រអប់មានព្រួញឡើងលើ នៅរបារខាងក្រោម (iPhone) ឬខាងលើ (iPad) នៃ Safari។
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800">
              <span className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
                <PlusSquare className="w-4 h-4" />
              </span>
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  ២. រើសយក Add to Home Screen
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  អូសបញ្ជីឡើងលើបន្តិច រួចចុចជម្រើស «Add to Home Screen» (បន្ថែមទៅអេក្រង់ដើម)។
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800">
              <span className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                ៣
              </span>
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  ៣. ចុច Add (បន្ថែម)
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  កម្មវិធីនឹងលេចឡើងលើ Home Screen ហើយបើកពេញអេក្រង់គ្មានរបារ Browser រំខាន។
                </p>
              </div>
            </li>
          </ol>

          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="w-full min-h-[48px] flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
          >
            យល់ព្រម បិទផ្ទាំងនេះ
          </button>
        </div>
      </div>
    </div>
  );

  if (variant === 'row') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
              {isInstallable ? (
                <Download className="w-4 h-4" />
              ) : (
                <Smartphone className="w-4 h-4" />
              )}
            </div>
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {isInstallable ? 'ដំឡើងកម្មវិធីលើទូរស័ព្ទ (App)' : 'ដំឡើងកម្មវិធីលើ iPhone / iPad'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isInstallable
                  ? 'បន្ថែមទៅ Home Screen ដើម្បីប្រើលឿន និងគ្មានអ៊ីនធឺណិត'
                  : 'មើលជំហានបន្ថែមទៅ Home Screen តាម Safari'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
        </button>
        {iosGuideModal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        aria-label={label}
        title={label}
        className="inline-flex items-center justify-center gap-1.5 w-10 sm:w-auto sm:px-3 h-10 rounded-lg border border-blue-200 dark:border-blue-800/80 bg-blue-50 dark:bg-blue-950/60 text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        {isInstallable ? (
          <Download className="w-4 h-4 shrink-0" />
        ) : (
          <Smartphone className="w-4 h-4 shrink-0" />
        )}
        <span className="hidden sm:inline">{label}</span>
      </button>
      {iosGuideModal}
    </>
  );
}
