import {
  Calendar,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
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
import {
  AngkorMoonlightBackdrop,
  KhmerCellLotusWatermark,
  KhmerKbachCorner,
  KhmerLotusCrest,
} from './KhmerRoyalOrnaments';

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
    <section
      aria-label="ប្រតិទិន"
      className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#060b16] via-[#091224] to-[#050914] border border-amber-500/40 shadow-[0_24px_60px_rgba(2,6,23,0.5)] p-3 sm:p-5 lg:p-6 space-y-5 text-slate-100"
    >
      {/* Subtle ambient royal glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[220px] rounded-full bg-amber-500/10 blur-3xl"
      />

      {/* Top Angkor Moonlight Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-amber-400/45 bg-[#060b16] shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
        <AngkorMoonlightBackdrop />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060b16]/90 via-[#060b16]/55 to-[#060b16]/75"
        />
        <KhmerKbachCorner position="tl" />

        <div className="relative z-10 p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="pl-5 sm:pl-6 space-y-0.5">
            <h1 className="text-2xl sm:text-3xl font-display font-bold bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(245,158,11,0.35)]">
              ប្រតិទិន
            </h1>
            <p className="text-xs sm:text-sm font-medium text-amber-200/85">
              {monthLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center border border-amber-400/40 rounded-xl bg-[#070e1e]/85 backdrop-blur-xs p-1 shadow-inner">
              <button
                type="button"
                onClick={() => onChangeMonth(shiftMonthKey(selectedMonth, -1))}
                aria-label="ខែមុន"
                className="min-w-[40px] min-h-[38px] flex items-center justify-center rounded-lg text-amber-200 hover:bg-amber-500/15 hover:text-amber-100 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 text-xs sm:text-sm font-semibold text-amber-100 whitespace-nowrap">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() => onChangeMonth(shiftMonthKey(selectedMonth, 1))}
                aria-label="ខែបន្ទាប់"
                className="min-w-[40px] min-h-[38px] flex items-center justify-center rounded-lg text-amber-200 hover:bg-amber-500/15 hover:text-amber-100 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <select
              aria-label="ជ្រើសរើសឆ្នាំប្រតិទិន"
              value={currentYear}
              onChange={(e) => handleSelectYear(Number(e.target.value))}
              className="min-h-[42px] px-3 py-2 text-xs sm:text-sm font-mono tabular-nums font-semibold bg-[#070e1e]/90 border border-amber-400/40 rounded-xl text-amber-100 focus:outline-none focus:border-amber-300 cursor-pointer"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y} className="bg-[#081022] text-amber-100">
                  ឆ្នាំ {y}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handleJumpToDate(todayISO)}
              disabled={selectedMonth === todayMonthKey && selectedDate === todayISO}
              className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 border border-amber-300/60 shadow-[0_0_16px_rgba(37,99,235,0.45)] disabled:opacity-45 disabled:shadow-none rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default"
            >
              ថ្ងៃនេះ
            </button>
          </div>
        </div>
      </div>

      {!isVerifiedHolidayYear(currentYear) && (
        <div className="bg-amber-950/45 border border-amber-400/40 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-200">
          កាលបរិច្ឆេទបុណ្យចន្ទគតិពេញលេញត្រូវបានផ្ទៀងផ្ទាត់សម្រាប់ឆ្នាំ ២០២៥ – ២០២៧។ សម្រាប់ឆ្នាំ {currentYear} កំពុងបង្ហាញតែថ្ងៃបុណ្យជាតិថេរប្រចាំឆ្នាំ។
        </div>
      )}

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start relative z-10">
        {/* Ornate Khmer Royal Monthly Calendar Grid */}
        <motion.div
          key={selectedMonth}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="xl:col-span-7 relative rounded-2xl border border-amber-400/50 bg-gradient-to-b from-[#081022]/95 via-[#070d1b]/98 to-[#050a14] p-3.5 sm:p-5 space-y-3.5 shadow-[0_14px_40px_rgba(0,0,0,0.45),inset_0_0_32px_rgba(245,158,11,0.06)]"
        >
          {/* Four corner Kbach flourishes + Top center lotus crest */}
          <KhmerKbachCorner position="tl" />
          <KhmerKbachCorner position="tr" />
          <KhmerKbachCorner position="bl" />
          <KhmerKbachCorner position="br" />
          <div
            aria-hidden="true"
            className="pointer-events-none flex justify-center -mt-1.5"
          >
            <KhmerLotusCrest className="w-24 sm:w-28 h-6" />
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-sm sm:text-base font-display font-bold text-amber-200">
              <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{monthLabel}</span>
            </div>
            <select
              aria-label="ជ្រើសរើសខែ"
              value={currentMonthNum}
              onChange={(e) =>
                onChangeMonth(`${currentYear}-${padTwo(Number(e.target.value))}`)
              }
              className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#0b152c] border border-amber-400/50 text-amber-100 focus:outline-none focus:border-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.16)] cursor-pointer"
            >
              {KHMER_MONTHS.map((mName, idx) => (
                <option key={mName} value={idx + 1} className="bg-[#081022] text-amber-100">
                  ខែ{mName}
                </option>
              ))}
            </select>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center border-b border-amber-500/20 pb-2">
            {WEEKDAY_HEADERS.map((wd, idx) => (
              <div
                key={wd + idx}
                className={`py-1 text-xs sm:text-sm font-display font-bold ${
                  idx === 0 ? 'text-rose-400' : 'text-amber-200/90'
                }`}
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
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
                  attendanceDotClass = 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.9)]';
                } else {
                  const arr = evaluateArrival(record.checkIn);
                  const dep = evaluateDeparture(record.checkOut);
                  if (arr.status === 'late') {
                    attendanceDotClass = 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]';
                  } else if (dep.status === 'overtime') {
                    attendanceDotClass = 'bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.9)]';
                  } else {
                    attendanceDotClass = 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]';
                  }
                }
              }

              const watermarkTone = isSelected
                ? 'sapphire'
                : isOfficial
                ? 'crimson'
                : 'gold';

              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  onClick={() => handleJumpToDate(cell.isoDate)}
                  aria-label={`${formatKhmerFullDate(cell.isoDate)}${
                    holiday ? ` · ${holiday.khmerName}` : ''
                  }`}
                  aria-pressed={isSelected}
                  className={`relative min-h-[58px] sm:min-h-[76px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between overflow-hidden transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    !cell.inCurrentMonth
                      ? 'opacity-35 border-amber-500/15 bg-[#060b16]/60 hover:opacity-60'
                      : isSelected
                      ? 'border-amber-300 bg-gradient-to-b from-blue-600/80 via-blue-800/80 to-[#061028] shadow-[0_0_18px_rgba(251,191,36,0.38),inset_0_0_14px_rgba(59,130,246,0.55)]'
                      : isOfficial
                      ? 'border-rose-500/75 bg-gradient-to-b from-rose-950/85 to-[#16060b] shadow-[inset_0_0_12px_rgba(244,63,94,0.22)] hover:border-rose-400'
                      : isObservance
                      ? 'border-amber-500/55 bg-gradient-to-b from-amber-950/60 to-[#140d05] hover:border-amber-400/85'
                      : 'border-amber-500/25 bg-[#0b1428]/90 hover:border-amber-400/60 hover:bg-[#101c38]'
                  }`}
                >
                  {cell.inCurrentMonth && (
                    <KhmerCellLotusWatermark tone={watermarkTone} />
                  )}

                  <div className="relative z-10 flex items-start justify-between gap-1 w-full">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full text-xs sm:text-sm font-mono tabular-nums font-bold ${
                        isToday
                          ? 'bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-700 text-white ring-2 ring-amber-300 shadow-[0_0_14px_rgba(59,130,246,0.85),0_0_8px_rgba(251,191,36,0.65)]'
                          : isSelected
                          ? 'text-white'
                          : isOfficial || cell.isSunday
                          ? 'text-rose-400'
                          : 'text-slate-100'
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
                      className={`relative z-10 text-[10px] sm:text-[11px] font-medium leading-tight line-clamp-2 w-full ${
                        isOfficial
                          ? 'text-rose-200'
                          : isSelected
                          ? 'text-amber-100'
                          : 'text-amber-200'
                      }`}
                    >
                      {holiday.shortLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Lotus Divider + Legend */}
          <div className="pt-2 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-500/40 to-amber-400/60" />
              <KhmerLotusCrest className="w-20 h-5 shrink-0" />
              <div className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-500/40 to-amber-400/60" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] sm:text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.8)] shrink-0" />
                <span>បុណ្យជាតិផ្លូវការ</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)] shrink-0" />
                <span>ប្រពៃណី / ទិវាពិសេស</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] shrink-0" />
                <span>មកធ្វើការ</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.8)] shrink-0" />
                <span>ឈប់សម្រាក / ច្បាប់</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Right Panel: Selected Date Detail & Holidays List */}
        <div className="xl:col-span-5 space-y-5">
          {/* Selected Date Card */}
          <div className="bg-[#081022]/90 border border-amber-500/35 rounded-2xl p-5 space-y-4 shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-amber-300/80">
                  កាលបរិច្ឆេទដែលបានជ្រើសរើស
                </div>
                <h2 className="text-base sm:text-lg font-display font-bold text-amber-100 mt-0.5">
                  {formatKhmerFullDate(selectedDate)}
                </h2>
                <div className="text-xs font-mono tabular-nums text-slate-400 mt-0.5">
                  {selectedDate}
                  {selectedDate === todayISO ? ' · ថ្ងៃនេះ' : ''}
                </div>
              </div>
            </div>

            {selectedHoliday ? (
              <div
                className={`rounded-xl border p-3.5 space-y-1.5 ${
                  selectedHoliday.isOfficialHoliday
                    ? 'border-rose-500/50 bg-rose-950/35'
                    : 'border-amber-500/45 bg-amber-950/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span
                    className={
                      selectedHoliday.isOfficialHoliday
                        ? 'text-rose-300'
                        : 'text-amber-300'
                    }
                  >
                    {selectedHoliday.isOfficialHoliday
                      ? 'ថ្ងៃបុណ្យជាតិផ្លូវការ'
                      : 'ប្រពៃណី / ទិវាពិសេស'}
                  </span>
                  <span className="text-slate-400 font-normal">
                    {KHMER_HOLIDAY_CATEGORY_LABELS[selectedHoliday.category]}
                  </span>
                </div>
                <div className="text-sm font-semibold text-white leading-snug">
                  {selectedHoliday.khmerName}
                </div>
                {selectedHoliday.note && (
                  <p className="text-xs text-slate-300">{selectedHoliday.note}</p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-amber-500/20 bg-[#0b152c]/70 px-3.5 py-2.5 text-xs text-slate-300">
                មិនមានថ្ងៃបុណ្យ ឬទិវាពិសេសចំថ្ងៃនេះទេ។
              </div>
            )}

            {/* Attendance record status on selected date */}
            <div className="pt-2 border-t border-amber-500/20 space-y-3">
              {selectedRecord ? (
                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-medium text-amber-100">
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
                      <div className="text-xs text-slate-400 truncate">
                        {selectedRecord.note}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditEntry(selectedRecord)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-medium text-white bg-gradient-to-r from-rose-700 to-rose-600 hover:from-rose-600 hover:to-rose-500 border border-rose-400/40 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-medium text-amber-100 bg-[#0d1933] hover:bg-[#132347] border border-amber-400/35 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <CalendarPlus className="w-4 h-4 shrink-0 text-amber-300" />
                    <span>កត់ត្រាវត្តមានថ្ងៃនេះ</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Holidays List (Month / Full Year) */}
          <div className="bg-[#081022]/90 border border-amber-500/35 rounded-2xl p-5 space-y-4 shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-display font-bold text-amber-200">
                បញ្ជីថ្ងៃបុណ្យ និងទិវាពិសេស
              </h2>

              <div
                role="tablist"
                aria-label="មើលបញ្ជីថ្ងៃបុណ្យ"
                className="inline-flex items-center gap-1 p-1 bg-[#050a16] border border-amber-500/25 rounded-lg"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={listScope === 'month'}
                  onClick={() => setListScope('month')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    listScope === 'month'
                      ? 'bg-gradient-to-r from-amber-500/25 to-blue-600/25 text-amber-100 border border-amber-400/40'
                      : 'text-slate-400 hover:text-amber-100'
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
                      ? 'bg-gradient-to-r from-amber-500/25 to-blue-600/25 text-amber-100 border border-amber-400/40'
                      : 'text-slate-400 hover:text-amber-100'
                  }`}
                >
                  ឆ្នាំ {currentYear} ({yearHolidays.length})
                </button>
              </div>
            </div>

            {displayedHolidayList.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <Clock className="w-6 h-6 text-amber-400/45 mx-auto" />
                <p className="text-sm text-slate-400">
                  {monthLabel} មិនមានថ្ងៃបុណ្យ ឬទិវាពិសេសទេ។
                </p>
                <button
                  type="button"
                  onClick={() => setListScope('year')}
                  className="text-xs font-medium text-amber-300 hover:underline cursor-pointer"
                >
                  មើលបញ្ជីថ្ងៃបុណ្យទាំងអស់ក្នុងឆ្នាំ {currentYear}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-amber-500/15 max-h-[380px] overflow-y-auto pr-1">
                {displayedHolidayList.map((holiday) => {
                  const isCurrentSelected = holiday.date === selectedDate;
                  return (
                    <button
                      key={`${holiday.date}-${holiday.khmerName}`}
                      type="button"
                      onClick={() => handleJumpToDate(holiday.date)}
                      className={`w-full py-3 px-2.5 -mx-1 rounded-xl text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                        isCurrentSelected
                          ? 'bg-blue-900/45 border border-amber-400/35'
                          : 'hover:bg-[#0d1833]'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-medium text-slate-100 leading-snug">
                          {holiday.khmerName}
                        </div>
                        <div className="text-xs text-slate-400">
                          {formatKhmerFullDate(holiday.date)}
                          {!holiday.isOfficialHoliday
                            ? ` · ${KHMER_HOLIDAY_CATEGORY_LABELS[holiday.category]}`
                            : ''}
                        </div>
                      </div>
                      <span
                        className={`text-xs font-mono tabular-nums font-semibold shrink-0 pt-0.5 ${
                          holiday.isOfficialHoliday
                            ? 'text-rose-400'
                            : 'text-amber-300'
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
