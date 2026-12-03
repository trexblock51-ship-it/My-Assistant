import { Download, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AttendanceRecord } from '../types/attendance';
import { exportBackupJson, parseBackupJson } from '../utils/storage';

interface BackupModalProps {
  isOpen: boolean;
  records: AttendanceRecord[];
  onClose: () => void;
  onImportRecords: (imported: AttendanceRecord[]) => void;
  onClearAll: () => void;
  onShowToast: (type: 'success' | 'info' | 'error', text: string) => void;
}

export function BackupModal({
  isOpen,
  records,
  onClose,
  onImportRecords,
  onClearAll,
  onShowToast,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setConfirmReset(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      if (!parsed) {
        onShowToast('error', 'ទម្រង់ឯកសារ JSON មិនត្រឹមត្រូវទេ។');
        return;
      }
      onImportRecords(parsed);
      onClose();
    } catch {
      onShowToast('error', 'មិនអាចអានឯកសារបានទេ។');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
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
            id="backup-modal-title"
            className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100"
          >
            បម្រុងទុក និងស្តារទិន្នន័យ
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

        <div className="p-5 sm:p-6 space-y-5 text-sm overflow-y-auto flex-1 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6">
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            ទិន្នន័យទាំងអស់ត្រូវបានរក្សាទុកក្នុង Browser របស់អ្នកដោយផ្ទាល់ (បច្ចុប្បន្នមាន{' '}
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
              {records.length}
            </span>{' '}
            កំណត់ត្រា)។ អ្នកអាចទាញយកទុកជាឯកសារបម្រុង ឬនាំចូលមកវិញគ្រប់ពេល។
          </p>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                exportBackupJson(records);
                onShowToast('success', 'បានទាញយកឯកសារបម្រុងទុក JSON រួចរាល់។');
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>ទាញយកឯកសារបម្រុងទុក (JSON)</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>នាំចូលទិន្នន័យពី JSON</span>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              សម្អាតទិន្នន័យទាំងអស់ក្នុង Browser
            </span>
            {confirmReset ? (
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmReset(false);
                  onClose();
                }}
                className="min-h-[44px] sm:min-h-[34px] px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
              >
                បញ្ជាក់ការលុបទាំងអស់
              </button>
            ) : (
              <button
                type="button"
                disabled={records.length === 0}
                onClick={() => setConfirmReset(true)}
                className="min-h-[44px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-xl sm:rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>លុបទាំងអស់</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
