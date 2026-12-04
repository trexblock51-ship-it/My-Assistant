import {
  Calendar,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Landmark,
  Pencil,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import type { AttendanceRecord, LeaveCategory, RecordType } from '../types/attendance';
import {
  getHolidayByDate,
  getHolidaysForMonth,
  getHolidaysForYear,
  isVerifiedHolidayYear,
  KHMER_HOLIDAY_CATEGORY_LABELS,
  VERIFIED_HOLIDAY_YEARS,
} from '../utils/khmerHolidays';
import {
  evaluateArrival,
  evaluateDeparture,
  formatKhmerFullDate,
  formatKhmerMonthYear,
  formatKhmerShortDate,
  formatTime12h,
  KHMER_MONTHS,
  LEAVE_CATEGORY_LABELS,
  padTwo,
  shiftMonthKey,
} from '../utils/time';

interface KhmerHolidayCalendarViewProps {
  records: AttendanceRecord[];
  selectedMonth: string;
  todayISO: string;
  onChangeMonth: (monthKey: string) => void;
  onOpenAddEntryForDate: (options: {
    date: string;
    type: RecordType;
    leaveCategory?: LeaveCategory;
    note?: string;
  }) => void;
  onEditEntry: (record: AttendanceRecord) => void;
}

const WEEKDAY_HEADERS = ['អា', 'ច', 'អ', 'ព', 'ព្រ', 'សុ', 'ស'] as const;

interface CalendarDayCell {
  isoDate: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isSunday: boolean;
}

function buildCalendarGrid(monthKey: string): CalendarDayCell[] {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const monthIndex = (Number(mStr) || 1) - 1;

  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();

  const cells: CalendarDayCell[] = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const dayNum = prevMonthDays - i;
    const dt = new Date(year, monthIndex - 1, dayNum);
    const iso = `${dt.getFullYear()}-${padTwo(dt.getMonth() + 1)}-${padTwo(dt.getDate())}`;
    cells.push({
      isoDate: iso,
      dayNumber: dayNum,
      inCurrentMonth: false,
      isSunday: dt.getDay() === 0,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, monthIndex, d);
    const iso = `${year}-${padTwo(monthIndex + 1)}-${padTwo(d)}`;
    cells.push({
      isoDate: iso,
      dayNumber: d,
      inCurrentMonth: true,
      isSunday: dt.getDay() === 0,
    });
  }

  const totalCells = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < totalCells) {
    const dt = new Date(year, monthIndex + 1, nextDay);
    const iso = `${dt.getFullYear()}-${padTwo(dt.getMonth() + 1)}-${padTwo(dt.getDate())}`;
    cells.push({
      isoDate: iso,
      dayNumber: nextDay,
      inCurrentMonth: false,
      isSunday: dt.getDay() === 0,
    });
    nextDay += 1;
  }

  return cells;
}

export function KhmerHolidayCalendarView({
  records,
  selectedMonth,
  todayISO,
  onChangeMonth,
  onOpenAddEntryForDate,
  onEditEntry,
}: KhmerHolidayCalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    todayISO.startsWith(`${selectedMonth}-`) ? todayISO : `${selectedMonth}-01`
  );
  const [listScope, setListScope] = useState<'month' | 'year'>('month');

  useEffect(() => {
    if (!selectedDate.startsWith(`${selectedMonth}-`)) {
      setSelectedDate(
        todayISO.startsWith(`${selectedMonth}-`) ? todayISO : `${selectedMonth}-01`
      );
    }
  }, [selectedMonth, todayISO, selectedDate]);

  const [yearStr, monthStr] = selectedMonth.split('-');
  const currentYear = Number(yearStr) || new Date().getFullYear();
  const currentMonthNum = Number(monthStr) || 1;
  const monthLabel = formatKhmerMonthYear(selectedMonth);
  const todayMonthKey = todayISO.slice(0, 7);

  const recordsByDate = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    for (const r of records) {
      map.set(r.date, r);
    }
    return map;
  }, [records]);

  const calendarCells = useMemo(
    () => buildCalendarGrid(selectedMonth),
    [selectedMonth]
  );

  const monthHolidays = useMemo(
    () => getHolidaysForMonth(selectedMonth),
    [selectedMonth]
  );

  const yearHolidays = useMemo(
    () => getHolidaysForYear(currentYear),
    [currentYear]
  );

  const selectedHoliday = useMemo(
    () => getHolidayByDate(selectedDate),
    [selectedDate]
  );

  const selectedRecord = recordsByDate.get(selectedDate);

  const handleJumpToDate = (isoDate: string) => {
    setSelectedDate(isoDate);
    const nextMonth = isoDate.slice(0, 7);
    if (nextMonth !== selectedMonth) {
      onChangeMonth(nextMonth);
    }
  };

  const handleSelectYear = (year: number) => {
    onChangeMonth(`${year}-${padTwo(currentMonthNum)}`);
  };

  const yearOptions = useMemo(() => {
    const set = new Set<number>([...VERIFIED_HOLIDAY_YEARS, currentYear]);
    return Array.from(set).sort((a, b) => a - b);
  }, [currentYear]);

  const displayedHolidayList = listScope === 'month' ? monthHolidays : yearHolidays;

  return (
    <section aria-label="ប្រតិទិន" className="space-y-5 sm:space-y-6">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors duration-200">
        <div className="flex items-center gap-2">
          <Landmark className="w-5 h-5 text-rose-700 dark:text-rose-400 shrink-0" />
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-50">
            ប្រតិទិន
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-1">
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(selectedMonth, -1))}
              aria-label="ខែមុន"
              className="min-w-[40px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(selectedMonth, 1))}
              aria-label="ខែបន្ទាប់"
              className="min-w-[40px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <select
            aria-label="ជ្រើសរើសឆ្នាំប្រតិទិន"
            value={currentYear}
            onChange={(e) => handleSelectYear(Number(e.target.value))}
            className="min-h-[42px] px-3 py-2 text-xs sm:text-sm font-mono tabular-nums font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 cursor-pointer"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                ឆ្នាំ {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => handleJumpToDate(todayISO)}
            disabled={selectedMonth === todayMonthKey && selectedDate === todayISO}
            className="min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-950/80 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default"
          >
            ថ្ងៃនេះ
          </button>
        </div>
      </div>

      {!isVerifiedHolidayYear(currentYear) && (
        <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
          កាលបរិច្ឆេទបុណ្យចន្ទគតិពេញលេញត្រូវបានផ្ទៀងផ្ទាត់សម្រាប់ឆ្នាំ ២០២៥ – ២០២៧។ សម្រាប់ឆ្នាំ {currentYear} កំពុងបង្ហាញតែថ្ងៃបុណ្យជាតិថេរប្រចាំឆ្នាំ។
        </div>
      )}

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Monthly Calendar Grid */}
        <motion.div
          key={selectedMonth}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 transition-colors duration-200"
        >
          <div className="flex items-center justify-between gap-2 pb-1">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
              <Calendar className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
              <span>{monthLabel}</span>
            </div>
            <select
              aria-label="ជ្រើសរើសខែ"
              value={currentMonthNum}
              onChange={(e) =>
                onChangeMonth(`${currentYear}-${padTwo(Number(e.target.value))}`)
              }
              className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              {KHMER_MONTHS.map((mName, idx) => (
                <option key={mName} value={idx + 1}>
                  ខែ{mName}
                </option>
              ))}
            </select>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
            {WEEKDAY_HEADERS.map((wd, idx) => (
              <div
                key={wd + idx}
                className={`py-1.5 text-xs font-semibold ${
                  idx === 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarCells.map((cell) => {
              const holiday = getHolidayByDate(cell.isoDate);
              const record = recordsByDate.get(cell.isoDate);
              const isToday = cell.isoDate === todayISO;
              const isSelected = cell.isoDate === selectedDate;
              const isOfficial = Boolean(holiday?.isOfficialHoliday);
              const isObservance = Boolean(holiday && !holiday.isOfficialHoliday);

              let attendanceDotClass = '';
              if (record) {
                if (record.type === 'leave') {
                  attendanceDotClass = 'bg-rose-500 dark:bg-rose-400';
                } else {
                  const arr = evaluateArrival(record.checkIn);
                  const dep = evaluateDeparture(record.checkOut);
                  if (arr.status === 'late') {
                    attendanceDotClass = 'bg-amber-500 dark:bg-amber-400';
                  } else if (dep.status === 'overtime') {
                    attendanceDotClass = 'bg-indigo-600 dark:bg-indigo-400';
                  } else {
                    attendanceDotClass = 'bg-emerald-600 dark:bg-emerald-400';
                  }
                }
              }

              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  onClick={() => handleJumpToDate(cell.isoDate)}
                  aria-label={`${formatKhmerFullDate(cell.isoDate)}${
                    holiday ? ` · ${holiday.khmerName}` : ''
                  }`}
                  aria-pressed={isSelected}
                  className={`relative min-h-[54px] sm:min-h-[72px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    !cell.inCurrentMonth
                      ? 'opacity-40 border-transparent bg-slate-50/60 dark:bg-slate-800/30'
                      : isSelected
                      ? 'border-blue-600 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/40'
                      : isOfficial
                      ? 'border-rose-200 dark:border-rose-900/70 bg-rose-50/75 dark:bg-rose-950/30 hover:bg-rose-100/70 dark:hover:bg-rose-950/50'
                      : isObservance
                      ? 'border-amber-200/80 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 hover:bg-amber-100/60 dark:hover:bg-amber-950/40'
                      : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 w-full">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs sm:text-sm font-mono tabular-nums font-semibold ${
                        isToday
                          ? 'bg-blue-700 dark:bg-blue-500 text-white'
                          : isOfficial
                          ? 'text-rose-700 dark:text-rose-300'
                          : cell.isSunday
                          ? 'text-rose-600/85 dark:text-rose-400/85'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {attendanceDotClass && (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 mt-1 ${attendanceDotClass}`}
                        title="មានកំណត់ត្រាវត្តមាន"
                      />
                    )}
                  </div>

                  {holiday && (
                    <span
                      className={`text-[10px] sm:text-[11px] font-medium leading-tight line-clamp-2 w-full ${
                        isOfficial
                          ? 'text-rose-700 dark:text-rose-300'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {holiday.shortLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Typographic Legend */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/85 dark:bg-rose-400/85 shrink-0" />
              <span>បុណ្យជាតិផ្លូវការ</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/80 dark:bg-amber-400/80 shrink-0" />
              <span>ពិធីសាសនាប្រពៃណី</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
              <span>មកធ្វើការ</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 dark:bg-rose-400 shrink-0" />
              <span>ឈប់សម្រាក / ច្បាប់</span>
            </span>
          </div>
        </motion.div>

        {/* Right Panel: Selected Date Detail & Holidays List */}
        <div className="xl:col-span-5 space-y-5">
          {/* Selected Date Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 transition-colors duration-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  កាលបរិច្ឆេទដែលបានជ្រើសរើស
                </div>
                <h2 className="text-base sm:text-lg font-display font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatKhmerFullDate(selectedDate)}
                </h2>
                <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedDate}
                  {selectedDate === todayISO ? ' · ថ្ងៃនេះ' : ''}
                </div>
              </div>
            </div>

            {selectedHoliday ? (
              <div
                className={`rounded-xl border p-3.5 space-y-1.5 ${
                  selectedHoliday.isOfficialHoliday
                    ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30'
                    : 'border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span
                    className={
                      selectedHoliday.isOfficialHoliday
                        ? 'text-rose-700 dark:text-rose-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }
                  >
                    {selectedHoliday.isOfficialHoliday
                      ? 'ថ្ងៃបុណ្យជាតិផ្លូវការ'
                      : 'ពិធីបុណ្យប្រពៃណី'}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 font-normal">
                    {KHMER_HOLIDAY_CATEGORY_LABELS[selectedHoliday.category]}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {selectedHoliday.khmerName}
                </div>
                {selectedHoliday.note && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {selectedHoliday.note}
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                មិនមានថ្ងៃបុណ្យជាតិចំថ្ងៃនេះទេ។
              </div>
            )}

            {/* Attendance record status on selected date */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              {selectedRecord ? (
                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {selectedRecord.type === 'leave'
                        ? selectedRecord.leaveCategory
                          ? LEAVE_CATEGORY_LABELS[selectedRecord.leaveCategory]
                          : 'ឈប់សម្រាក'
                        : `ចូល ${formatTime12h(selectedRecord.checkIn)}${
                            selectedRecord.checkOut
                              ? ` · ចេញ ${formatTime12h(selectedRecord.checkOut)}`
                              : ''
                          }`}
                    </div>
                    {selectedRecord.note && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {selectedRecord.note}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditEntry(selectedRecord)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-950/80 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 shrink-0" />
                    <span>កែប្រែ</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {selectedHoliday?.isOfficialHoliday && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenAddEntryForDate({
                          date: selectedDate,
                          type: 'leave',
                          leaveCategory: 'holiday',
                          note: selectedHoliday.khmerName,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-medium text-white bg-rose-700 hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>កត់ត្រាជាថ្ងៃបុណ្យជាតិ</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAddEntryForDate({
                        date: selectedDate,
                        type: 'work',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <CalendarPlus className="w-4 h-4 shrink-0 text-blue-700 dark:text-blue-400" />
                    <span>កត់ត្រាវត្តមានថ្ងៃនេះ</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Holidays List (Month / Full Year) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 transition-colors duration-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                បញ្ជីថ្ងៃបុណ្យជាតិ
              </h2>

              <div
                role="tablist"
                aria-label="មើលបញ្ជីថ្ងៃបុណ្យ"
                className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={listScope === 'month'}
                  onClick={() => setListScope('month')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    listScope === 'month'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  ខែនេះ ({monthHolidays.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={listScope === 'year'}
                  onClick={() => setListScope('year')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    listScope === 'year'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  ឆ្នាំ {currentYear} ({yearHolidays.length})
                </button>
              </div>
            </div>

            {displayedHolidayList.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <Clock className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {monthLabel} មិនមានថ្ងៃបុណ្យជាតិផ្លូវការទេ។
                </p>
                <button
                  type="button"
                  onClick={() => setListScope('year')}
                  className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  មើលបញ្ជីបុណ្យជាតិទាំងអស់ក្នុងឆ្នាំ {currentYear}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[380px] overflow-y-auto pr-1">
                {displayedHolidayList.map((holiday) => {
                  const isCurrentSelected = holiday.date === selectedDate;
                  return (
                    <button
                      key={`${holiday.date}-${holiday.khmerName}`}
                      type="button"
                      onClick={() => handleJumpToDate(holiday.date)}
                      className={`w-full py-3 px-2.5 -mx-1 rounded-xl text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                        isCurrentSelected
                          ? 'bg-blue-50/70 dark:bg-blue-950/35'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                          {holiday.khmerName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {formatKhmerFullDate(holiday.date)}
                          {!holiday.isOfficialHoliday ? ' · ពិធីសាសនា' : ''}
                        </div>
                      </div>
                      <span
                        className={`text-xs font-mono tabular-nums font-semibold shrink-0 pt-0.5 ${
                          holiday.isOfficialHoliday
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {formatKhmerShortDate(holiday.date)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
