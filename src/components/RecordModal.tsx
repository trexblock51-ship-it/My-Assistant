import { Landmark, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  AttendanceRecord,
  LeaveCategory,
  RecordType,
} from '../types/attendance';
import { getHolidayByDate } from '../utils/khmerHolidays';
import {
  calculateLunchOverlapMinutes,
  calculateWorkedMinutes,
  evaluateAfternoonArrival,
  evaluateArrival,
  evaluateDeparture,
  formatTime12h,
  LEAVE_CATEGORY_LABELS,
  LUNCH_END_TIME,
  LUNCH_START_TIME,
  minutesToDurationKhmer,
  timeStringToMinutes,
  WORK_END_TIME,
  WORK_START_TIME,
} from '../utils/time';

interface RecordModalProps {
  isOpen: boolean;
  initialDate: string;
  initialType: RecordType;
  initialLeaveCategory?: LeaveCategory;
  initialNote?: string;
  existingRecord?: AttendanceRecord;
  allRecords: AttendanceRecord[];
  onClose: () => void;
  onSave: (record: AttendanceRecord) => void;
}

const LEAVE_CATEGORIES: LeaveCategory[] = [
  'sick',
  'personal',
  'annual',
  'holiday',
  'other',
];

export function RecordModal({
  isOpen,
  initialDate,
  initialType,
  initialLeaveCategory,
  initialNote,
  existingRecord,
  allRecords,
  onClose,
  onSave,
}: RecordModalProps) {
  const [date, setDate] = useState(initialDate);
  const [type, setType] = useState<RecordType>(initialType);
  const [checkIn, setCheckIn] = useState(WORK_START_TIME);
  const [breakIn, setBreakIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [leaveCategory, setLeaveCategory] = useState<LeaveCategory>('personal');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (existingRecord) {
      setDate(existingRecord.date);
      setType(existingRecord.type);
      setCheckIn(existingRecord.checkIn || WORK_START_TIME);
      setBreakIn(existingRecord.breakIn || '');
      setCheckOut(existingRecord.checkOut || '');
      setLeaveCategory(existingRecord.leaveCategory || 'personal');
      setNote(existingRecord.note || '');
    } else {
      setDate(initialDate);
      setType(initialType);
      setCheckIn(WORK_START_TIME);
      setBreakIn(LUNCH_END_TIME);
      setCheckOut(WORK_END_TIME);
      setLeaveCategory(initialLeaveCategory || 'personal');
      setNote(initialNote || '');
    }
  }, [isOpen, existingRecord, initialDate, initialType, initialLeaveCategory, initialNote]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const arrivalPreview =
    type === 'work' ? evaluateArrival(checkIn || null) : null;
  const afternoonArrivalPreview =
    type === 'work' && breakIn ? evaluateAfternoonArrival(breakIn) : null;
  const departurePreview =
    type === 'work' ? evaluateDeparture(checkOut || null) : null;
  const workedPreview =
    type === 'work'
      ? calculateWorkedMinutes(
          checkIn || null,
          checkOut || null,
          breakIn || null
        )
      : null;
  const lunchOverlapPreview =
    type === 'work'
      ? calculateLunchOverlapMinutes(checkIn || null, checkOut || null)
      : 0;

  const existingSameDate =
    !existingRecord && allRecords.some((r) => r.date === date);
  const holidayOnDate = date ? getHolidayByDate(date) : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!date) {
      setError('សូមជ្រើសរើសកាលបរិច្ឆេទ។');
      return;
    }

    if (type === 'work') {
      if (!checkIn) {
        setError('សូមបញ្ចូលម៉ោងចូលធ្វើការ។');
        return;
      }
      const inMin = timeStringToMinutes(checkIn);
      const bInMin = timeStringToMinutes(breakIn);
      const outMin = timeStringToMinutes(checkOut);

      if (inMin !== null && bInMin !== null && bInMin < inMin) {
        setError('ម៉ោងចូលវិញរសៀលមិនអាចមុនម៉ោងចូលព្រឹកបានទេ។');
        return;
      }
      if (inMin !== null && outMin !== null && outMin < inMin) {
        setError('ម៉ោងចេញពីធ្វើការមិនអាចមុនម៉ោងចូលធ្វើការបានទេ។');
        return;
      }
      if (bInMin !== null && outMin !== null && outMin < bInMin) {
        setError('ម៉ោងចេញល្ងាចមិនអាចមុនម៉ោងចូលវិញរសៀលបានទេ។');
        return;
      }
    }

    onSave({
      date,
      type,
      checkIn: type === 'work' ? checkIn : null,
      breakOut: null,
      breakIn: type === 'work' ? breakIn || null : null,
      checkOut: type === 'work' ? checkOut || null : null,
      leaveCategory: type === 'leave' ? leaveCategory : null,
      note: note.trim(),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg max-h-[88dvh] flex flex-col shadow-xl overflow-hidden overscroll-contain animate-sheet-up">
        <div
          className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3 mb-1 shrink-0 sm:hidden"
          aria-hidden="true"
        />

        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <h2
            id="record-modal-title"
            className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100"
          >
            {existingRecord ? 'កែប្រែកំណត់ត្រាវត្តមាន' : 'បន្ថែមកំណត់ត្រាវត្តមាន'}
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

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6">
          {/* Type Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setType('work')}
              className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                type === 'work'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              មកធ្វើការ (Check In/Out)
            </button>
            <button
              type="button"
              onClick={() => setType('leave')}
              className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                type === 'leave'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              សុំច្បាប់ / ឈប់សម្រាក
            </button>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="record-date"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              កាលបរិច្ឆេទ
            </label>
            <input
              id="record-date"
              type="date"
              value={date}
              disabled={Boolean(existingRecord)}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:bg-slate-50 dark:disabled:bg-slate-800/50 disabled:text-slate-500 dark:disabled:text-slate-500 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
            />
            {existingSameDate && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                ថ្ងៃនេះមានកំណត់ត្រារួចហើយ — ការរក្សាទុកនឹងជំនួសកំណត់ត្រាចាស់។
              </p>
            )}
            {holidayOnDate && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-rose-50/75 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 text-xs">
                <div className="flex items-center gap-1.5 text-rose-700 dark:text-rose-300 min-w-0">
                  <Landmark className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate font-medium">
                    {holidayOnDate.khmerName}
                  </span>
                </div>
                {holidayOnDate.isOfficialHoliday &&
                  (type !== 'leave' || leaveCategory !== 'holiday') && (
                    <button
                      type="button"
                      onClick={() => {
                        setType('leave');
                        setLeaveCategory('holiday');
                        if (!note.trim()) setNote(holidayOnDate.khmerName);
                      }}
                      className="text-rose-700 dark:text-rose-300 font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      ជ្រើសថ្ងៃបុណ្យ
                    </button>
                  )}
              </div>
            )}
          </div>

          {type === 'work' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="record-checkin"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    ម៉ោងចូលព្រឹក (ស្តង់ដារ {formatTime12h(WORK_START_TIME)})
                  </label>
                  <input
                    id="record-checkin"
                    type="time"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
                  />
                  {arrivalPreview && (
                    <p
                      className={`text-xs font-medium ${
                        arrivalPreview.status === 'late'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {arrivalPreview.label}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="record-breakin"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      ម៉ោងចូលវិញរសៀល (ស្តង់ដារ {formatTime12h(LUNCH_END_TIME)})
                    </label>
                    {breakIn && (
                      <button
                        type="button"
                        onClick={() => setBreakIn('')}
                        className="text-[11px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                      >
                        សម្អាត
                      </button>
                    )}
                  </div>
                  <input
                    id="record-breakin"
                    type="time"
                    value={breakIn}
                    onChange={(e) => setBreakIn(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
                  />
                  {afternoonArrivalPreview ? (
                    <p
                      className={`text-xs font-medium ${
                        afternoonArrivalPreview.status === 'late'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {afternoonArrivalPreview.label}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      កត់ត្រាម៉ោងចូលវិញ (សម្រាកចាប់ពី {formatTime12h(LUNCH_START_TIME)})
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="record-checkout"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  ម៉ោងចេញល្ងាច (ស្តង់ដារ {formatTime12h(WORK_END_TIME)})
                </label>
                <input
                  id="record-checkout"
                  type="time"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
                />
                {departurePreview && checkOut && (
                  <p
                    className={`text-xs font-medium ${
                      departurePreview.status === 'overtime'
                        ? 'text-indigo-700 dark:text-indigo-400'
                        : departurePreview.status === 'early'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {departurePreview.label}
                  </p>
                )}
              </div>

              {workedPreview !== null && (
                <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      រយៈពេលធ្វើការពិតប្រាកដ៖
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {minutesToDurationKhmer(workedPreview)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>
                      {breakIn
                        ? `គិតសម្រាកស្វ័យប្រវត្តិពី ${formatTime12h(LUNCH_START_TIME)}`
                        : `ម៉ោងសម្រាកថ្ងៃត្រង់ (${formatTime12h(LUNCH_START_TIME)} – ${formatTime12h(LUNCH_END_TIME)})`}
                    </span>
                    <span className="font-mono tabular-nums">
                      {breakIn
                        ? `ចូលវិញ ${formatTime12h(breakIn)}`
                        : lunchOverlapPreview > 0
                        ? `ដក ${minutesToDurationKhmer(lunchOverlapPreview)}`
                        : '0 នាទី'}
                    </span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="leave-category"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                ប្រភេទនៃការឈប់សម្រាក / សុំច្បាប់
              </label>
              <select
                id="leave-category"
                value={leaveCategory}
                onChange={(e) => setLeaveCategory(e.target.value as LeaveCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
              >
                {LEAVE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {LEAVE_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="record-note"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              កំណត់ចំណាំ (ស្រេចចិត្ត)
            </label>
            <textarea
              id="record-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                type === 'leave'
                  ? 'ឧទាហរណ៍៖ ឈឺក្បាល សុំសម្រាក ១ ថ្ងៃ...'
                  : 'ឧទាហរណ៍៖ ស្ទះចរាចរណ៍ ឬធ្វើការបន្ថែមរៀបចំរបាយការណ៍...'
              }
              className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 resize-none"
            />
          </div>

          {error && (
            <p className="text-sm text-rose-700 dark:text-rose-400 font-medium" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              បោះបង់
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              រក្សាទុកកំណត់ត្រា
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
