import { Keyboard, X } from 'lucide-react';
import { useEffect } from 'react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUT_ITEMS: { keys: string[]; description: string }[] = [
  {
    keys: ['C'],
    description: 'ចុចម៉ោងបន្ទាប់ថ្ងៃនេះ (ចូលព្រឹក → ចូលរសៀល → ចេញល្ងាច)',
  },
  {
    keys: ['N'],
    description: 'បន្ថែមកំណត់ត្រា ឬសុំច្បាប់ថ្មី',
  },
  {
    keys: ['1'],
    description: 'ទៅកាន់ទំព័រដើម (ថ្ងៃនេះ និងបញ្ជីប្រចាំខែ)',
  },
  {
    keys: ['2'],
    description: 'ទៅកាន់របាយការណ៍ប្រចាំខែ',
  },
  {
    keys: ['3'],
    description: 'ទៅកាន់ប្រតិទិន',
  },
  {
    keys: ['4'],
    description: 'ទៅកាន់ Hort Chou Jewelry (Designer community)',
  },
  {
    keys: ['D'],
    description: 'ប្តូរផ្ទៃភ្លឺ / ងងឹត (Light / Dark)',
  },
  {
    keys: ['B'],
    description: 'បើកផ្ទាំងបម្រុងទុក និងស្តារទិន្នន័យ (JSON)',
  },
  {
    keys: ['?'],
    description: 'បើក ឬបិទផ្ទាំងផ្លូវកាត់នេះ',
  },
  {
    keys: ['Esc'],
    description: 'បិទផ្ទាំងដែលកំពុងបើក',
  },
];

export function KeyboardShortcutsModal({
  isOpen,
  onClose,
}: KeyboardShortcutsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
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
            <Keyboard className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0" />
            <h2
              id="shortcuts-modal-title"
              className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100"
            >
              ផ្លូវកាត់លើកុំព្យូទ័រ (Shortcuts)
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

        <div className="p-5 sm:p-6 space-y-2.5 overflow-y-auto flex-1 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {SHORTCUT_ITEMS.map((item) => (
              <div
                key={item.keys.join('+')}
                className="py-2.5 flex items-center justify-between gap-4 text-sm"
              >
                <span className="text-slate-700 dark:text-slate-300 leading-snug">
                  {item.description}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  {item.keys.map((k) => (
                    <kbd
                      key={k}
                      className="px-2 py-1 min-w-[28px] text-center text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md"
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
