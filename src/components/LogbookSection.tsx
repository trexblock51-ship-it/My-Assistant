import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { AttendanceRecord, FilterStatus } from '../types/attendance';
import {
  calculateWorkedMinutes,
  evaluateAfternoonArrival,
  evaluateArrival,
  evaluateDeparture,
  formatKhmerMonthYear,
  formatKhmerShortDate,
  formatKhmerWeekday,
  formatTime12h,
  LEAVE_CATEGORY_LABELS,
  minutesToDurationKhmer,
  shiftMonthKey,
} from '../utils/time';

interface LogbookSectionProps {
  records: AttendanceRecord[];
  selectedMonth: string;
  onChangeMonth: (monthKey: string) => void;
  onAddEntry: () => void;
  onEditEntry: (record: AttendanceRecord) => void;
  onDeleteEntry: (date: string) => void;
}

const FILTER_TABS: { key: FilterStatus; label: string }[] = [
  { key: 'all', label: 'ទាំងអស់' },
  { key: 'late', label: 'មកយឺត' },
  { key: 'overtime', label: 'ម៉ោងបន្ថែម (OT)' },
  { key: 'leave', label: 'ឈប់សម្រាក' },
];

export function LogbookSection({
  records,
  selectedMonth,
  onChangeMonth,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
}: LogbookSectionProps) {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteDate, setConfirmDeleteDate] = useState<string | null>(null);

  const monthRecords = records
    .filter((r) => r.date.startsWith(`${selectedMonth}-`))
    .sort((a, b) => b.date.localeCompare(a.date));

  const filteredRecords = monthRecords.filter((record) => {
    if (filter === 'leave' && record.type !== 'leave') return false;
    if (filter === 'late') {
      if (record.type !== 'work') return false;
      const morningLate = evaluateArrival(record.checkIn).status === 'late';
      const afternoonLate =
        evaluateAfternoonArrival(record.breakIn).status === 'late';
      if (!morningLate && !afternoonLate) return false;
    }
    if (filter === 'overtime') {
      if (record.type !== 'work') return false;
      if (evaluateDeparture(record.checkOut).status !== 'overtime') return false;
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    const weekday = formatKhmerWeekday(record.date).toLowerCase();
    const shortDate = formatKhmerShortDate(record.date).toLowerCase();
    const leaveLabel = record.leaveCategory
      ? LEAVE_CATEGORY_LABELS[record.leaveCategory].toLowerCase()
      : '';
    return (
      record.date.includes(q) ||
      weekday.includes(q) ||
      shortDate.includes(q) ||
      record.note.toLowerCase().includes(q) ||
      leaveLabel.includes(q)
    );
  });

  return (
    <section
      aria-label="កំណត់ត្រាវត្តមានប្រចាំខែ"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden transition-colors duration-200"
    >
      {/* Toolbar */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100">
              បញ្ជីវត្តមានប្រចាំខែ
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              · {monthRecords.length} ថ្ងៃ
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onChangeMonth(shiftMonthKey(selectedMonth, -1))}
                aria-label="ខែមុន"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-l-xl transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <label className="relative px-3 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap cursor-pointer">
                <span>{formatKhmerMonthYear(selectedMonth)}</span>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => {
                    if (e.target.value) onChangeMonth(e.target.value);
                  }}
                  aria-label="ជ្រើសរើសខែ"
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </label>
              <button
                type="button"
                onClick={() => onChangeMonth(shiftMonthKey(selectedMonth, 1))}
                aria-label="ខែបន្ទាប់"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-r-xl transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={onAddEntry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-transparent dark:border-blue-800/60 rounded-xl transition-colors whitespace-nowrap cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>បន្ថែមកំណត់ត្រា</span>
              <kbd className="hidden md:inline-flex ml-0.5 px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-blue-100/80 dark:bg-blue-900/70 text-blue-700 dark:text-blue-300 rounded">
                N
              </kbd>
            </motion.button>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="ត្រងតាមស្ថានភាព"
            data-swipe-ignore="true"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start overflow-x-auto max-w-full"
          >
            {FILTER_TABS.map((tab) => {
              const isSelected = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setFilter(tab.key)}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="logbook-filter-pill"
                      transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                      className="absolute inset-0 bg-white dark:bg-slate-900 rounded-md shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ស្វែងរកតាមថ្ងៃ ឬកំណត់ចំណាំ..."
              className="w-full pl-9 pr-9 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="សម្អាតពាក្យស្វែងរក"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[30px] min-h-[30px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table or Empty State */}
      {filteredRecords.length === 0 ? (
        <div className="px-6 py-12 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {monthRecords.length === 0
              ? `មិនទាន់មានកំណត់ត្រាសម្រាប់${formatKhmerMonthYear(selectedMonth)}ទេ`
              : 'មិនមានកំណត់ត្រាត្រូវនឹងការស្វែងរកនេះទេ'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            {monthRecords.length === 0
              ? 'ចុច «ចូលធ្វើការ» នៅផ្នែកខាងលើសម្រាប់ថ្ងៃនេះ ឬបន្ថែមកំណត់ត្រាដោយដៃសម្រាប់ថ្ងៃកន្លងមក។'
              : 'សាកល្បងប្តូរពាក្យស្វែងរក ឬជ្រើសរើសប្រភេទ «ទាំងអស់» ដើម្បីមើលទិន្នន័យឡើងវិញ។'}
          </p>
          {monthRecords.length === 0 && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onAddEntry}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>បន្ថែមកំណត់ត្រាដំបូង</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Card List (easy to read on Phone without horizontal scroll) */}
          <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
            {filteredRecords.map((row) => {
              const isLeave = row.type === 'leave';
              const arrival = evaluateArrival(row.checkIn);
              const afternoonArrival = evaluateAfternoonArrival(row.breakIn);
              const departure = evaluateDeparture(row.checkOut);
              const worked = calculateWorkedMinutes(
                row.checkIn,
                row.checkOut,
                row.breakIn
              );
              const isConfirmingDelete = confirmDeleteDate === row.date;

              return (
                <div key={row.date} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {formatKhmerShortDate(row.date)} · {formatKhmerWeekday(row.date)}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {row.date}
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditEntry(row)}
                        aria-label={`កែប្រែកំណត់ត្រា ${row.date}`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-xl transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {isConfirmingDelete ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteEntry(row.date);
                            setConfirmDeleteDate(null);
                          }}
                          onBlur={() => setConfirmDeleteDate(null)}
                          className="min-h-[44px] px-3 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer"
                        >
                          បញ្ជាក់លុប
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteDate(row.date)}
                          aria-label={`លុបកំណត់ត្រា ${row.date}`}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-xl transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isLeave ? (
                    <div className="text-sm font-medium text-rose-700 dark:text-rose-400">
                      {row.leaveCategory
                        ? LEAVE_CATEGORY_LABELS[row.leaveCategory]
                        : 'ឈប់សម្រាក'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                      <div>
                        <div className="text-slate-500 dark:text-slate-400">ម៉ោងចូលព្រឹក</div>
                        <div className="font-mono tabular-nums font-semibold text-sm text-slate-900 dark:text-slate-100">
                          {formatTime12h(row.checkIn)}
                        </div>
                        <div
                          className={`font-medium mt-0.5 ${
                            arrival.status === 'late'
                              ? 'text-amber-700 dark:text-amber-400'
                              : arrival.status === 'none'
                              ? 'text-slate-400 dark:text-slate-500'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {arrival.label}
                        </div>
                      </div>

                      <div>
                        <div className="text-slate-500 dark:text-slate-400">ម៉ោងចេញល្ងាច</div>
                        <div className="font-mono tabular-nums font-semibold text-sm text-slate-900 dark:text-slate-100">
                          {formatTime12h(row.checkOut)}
                        </div>
                        <div
                          className={`font-medium mt-0.5 ${
                            departure.status === 'overtime'
                              ? 'text-indigo-700 dark:text-indigo-400'
                              : departure.status === 'early'
                              ? 'text-amber-700 dark:text-amber-400'
                              : departure.status === 'none'
                              ? 'text-slate-400 dark:text-slate-500'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {departure.label}
                        </div>
                      </div>

                      {row.breakIn && (
                        <div className="col-span-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2">
                          <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                            ចូលវិញរសៀល {formatTime12h(row.breakIn)}
                          </span>
                          <span
                            className={`font-medium ${
                              afternoonArrival.status === 'late'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {afternoonArrival.label}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate">
                      {row.note ? `ចំណាំ៖ ${row.note}` : 'គ្មានកំណត់ចំណាំ'}
                    </span>
                    {!isLeave && worked !== null && (
                      <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300 shrink-0">
                        សរុប {minutesToDurationKhmer(worked)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto" data-swipe-ignore="true">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 whitespace-nowrap">កាលបរិច្ឆេទ</th>
                  <th className="py-3 px-4 whitespace-nowrap">ចូលព្រឹក</th>
                  <th className="py-3 px-4 whitespace-nowrap">ចូលវិញរសៀល</th>
                  <th className="py-3 px-4 whitespace-nowrap">ស្ថានភាពចូល</th>
                  <th className="py-3 px-4 whitespace-nowrap">ម៉ោងចេញ</th>
                  <th className="py-3 px-4 whitespace-nowrap">ស្ថានភាពចេញ / OT</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">រយៈពេលសរុប</th>
                  <th className="py-3 px-4 whitespace-nowrap">កំណត់ចំណាំ</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredRecords.map((row) => {
                  const isLeave = row.type === 'leave';
                  const arrival = evaluateArrival(row.checkIn);
                  const afternoonArrival = evaluateAfternoonArrival(row.breakIn);
                  const departure = evaluateDeparture(row.checkOut);
                  const worked = calculateWorkedMinutes(
                    row.checkIn,
                    row.checkOut,
                    row.breakIn
                  );
                  const isConfirmingDelete = confirmDeleteDate === row.date;

                  return (
                    <tr
                      key={row.date}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {formatKhmerShortDate(row.date)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {formatKhmerWeekday(row.date)} ·{' '}
                          <span className="font-mono tabular-nums">{row.date}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {isLeave ? '—' : formatTime12h(row.checkIn)}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {isLeave || !row.breakIn ? (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        ) : (
                          formatTime12h(row.breakIn)
                        )}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        {isLeave ? (
                          <span className="text-rose-700 dark:text-rose-400 font-medium">
                            {row.leaveCategory
                              ? LEAVE_CATEGORY_LABELS[row.leaveCategory]
                              : 'ឈប់សម្រាក'}
                          </span>
                        ) : (
                          <div className="space-y-0.5">
                            <div
                              className={`font-medium ${
                                arrival.status === 'late'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : arrival.status === 'none'
                                  ? 'text-slate-400 dark:text-slate-500'
                                  : 'text-emerald-700 dark:text-emerald-400'
                              }`}
                            >
                              {arrival.label}
                            </div>
                            {row.breakIn && (
                              <div
                                className={`text-xs font-medium ${
                                  afternoonArrival.status === 'late'
                                    ? 'text-amber-700 dark:text-amber-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {afternoonArrival.label}
                              </div>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {isLeave ? '—' : formatTime12h(row.checkOut)}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        {isLeave ? (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        ) : (
                          <span
                            className={`font-medium ${
                              departure.status === 'overtime'
                                ? 'text-indigo-700 dark:text-indigo-400'
                                : departure.status === 'early'
                                ? 'text-amber-700 dark:text-amber-400'
                                : departure.status === 'none'
                                ? 'text-slate-400 dark:text-slate-500'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {departure.label}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {isLeave
                          ? '0 នាទី'
                          : worked !== null
                          ? minutesToDurationKhmer(worked)
                          : '—'}
                      </td>

                      <td className="py-3 px-4 max-w-[200px]">
                        <span
                          className="text-slate-600 dark:text-slate-400 block truncate"
                          title={row.note}
                        >
                          {row.note || '—'}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onEditEntry(row)}
                            aria-label={`កែប្រែកំណត់ត្រា ${row.date}`}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-md transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {isConfirmingDelete ? (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteEntry(row.date);
                                setConfirmDeleteDate(null);
                              }}
                              onBlur={() => setConfirmDeleteDate(null)}
                              className="px-2.5 py-1 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md transition-colors cursor-pointer"
                            >
                              បញ្ជាក់លុប
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteDate(row.date)}
                              aria-label={`លុបកំណត់ត្រា ${row.date}`}
                              className="p-2 text-slate-400 dark:text-slate-500 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-md transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
