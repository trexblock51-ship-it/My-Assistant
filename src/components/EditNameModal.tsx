import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface EditNameModalProps {
  isOpen: boolean;
  currentName: string;
  onClose: () => void;
  onSaveName: (nextName: string) => Promise<void>;
}

export function EditNameModal({
  isOpen,
  currentName,
  onClose,
  onSaveName,
}: EditNameModalProps) {
  const [name, setName] = useState(currentName);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setName(currentName);
    setError(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, currentName, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('សូមបញ្ចូលឈ្មោះពិតយ៉ាងតិច ២ តួអក្សរ។');
      return;
    }
    if (trimmed.length > 120) {
      setError('ឈ្មោះវែងពេក (អតិបរមា ១២០ តួអក្សរ)។');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSaveName(trimmed);
      onClose();
    } catch {
      setError('មិនអាចកែប្រែឈ្មោះបានទេ សូមសាកល្បងម្តងទៀត។');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-name-modal-title"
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
          <h2
            id="edit-name-modal-title"
            className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100"
          >
            កែប្រែឈ្មោះពិត
          </h2>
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
          className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6"
        >
          <div className="space-y-2">
            <label
              htmlFor="edit-real-name"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              ឈ្មោះពិតរបស់អ្នក
            </label>
            <input
              id="edit-real-name"
              type="text"
              autoFocus
              maxLength={120}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="ឧទាហរណ៍៖ សុខ វិបុល ឬ Sok Vibol"
              className="w-full px-4 py-3 min-h-[48px] text-base bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
            />
            {error && (
              <p className="text-sm text-rose-700 dark:text-rose-400 font-medium" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              បោះបង់
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="w-full sm:w-auto px-5 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl sm:rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSaving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកឈ្មោះ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
