import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useMemo, useState } from 'react';
import type { AttendanceRecord } from '../types/attendance';
import { getHolidayByDate } from '../utils/khmerHolidays';
import {
  formatKhmerMonthYear,
  formatKhmerWeekday,
  KHMER_MONTHS,
  padTwo,
  parseLocalDate,
  shiftMonthKey,
} from '../utils/time';

interface CosmicTodayCalendarCardProps {
  records: AttendanceRecord[];
  selectedMonth: string;
  todayISO: string;
  onChangeMonth: (monthKey: string) => void;
  onSelectDate: (dateISO: string, existingRecord?: AttendanceRecord) => void;
  onOpenFullCalendar: () => void;
}

const WEEKDAY_SHORT = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

export function CosmicTodayCalendarCard({
  records,
  selectedMonth,
  todayISO,
  onChangeMonth,
  onSelectDate,
  onOpenFullCalendar,
}: CosmicTodayCalendarCardProps) {
  const leafGradId = useId();
  const leafVeinId = useId();
  const [monthDirection, setMonthDirection] = useState<1 | -1>(1);

  const handleMonthStep = (delta: -1 | 1) => {
    setMonthDirection(delta);
    onChangeMonth(shiftMonthKey(selectedMonth, delta));
  };

  const recordsByDate = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    for (const r of records) {
      map.set(r.date, r);
    }
    return map;
  }, [records]);

  const calendarCells = useMemo(() => {
    const [yearStr, monthStr] = selectedMonth.split('-');
    const year = Number(yearStr) || new Date().getFullYear();
    const monthIndex = (Number(monthStr) || 1) - 1;
    const firstDay = new Date(year, monthIndex, 1);
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    // Monday-first offset: Sun (0) -> 6, Mon (1) -> 0, ...
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: {
      dateISO: string;
      dayNum: number;
      inCurrentMonth: boolean;
    }[] = [];

    const prevMonthLastDay = new Date(year, monthIndex, 0);
    const prevYear = prevMonthLastDay.getFullYear();
    const prevMonth = prevMonthLastDay.getMonth() + 1;
    const prevDaysCount = prevMonthLastDay.getDate();

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevDaysCount - i;
      cells.push({
        dateISO: `${prevYear}-${padTwo(prevMonth)}-${padTwo(d)}`,
        dayNum: d,
        inCurrentMonth: false,
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        dateISO: `${year}-${padTwo(monthIndex + 1)}-${padTwo(d)}`,
        dayNum: d,
        inCurrentMonth: true,
      });
    }

    const nextMonthFirstDay = new Date(year, monthIndex + 1, 1);
    const nextYear = nextMonthFirstDay.getFullYear();
    const nextMonth = nextMonthFirstDay.getMonth() + 1;
    const remainder = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
    for (let d = 1; d <= remainder; d++) {
      cells.push({
        dateISO: `${nextYear}-${padTwo(nextMonth)}-${padTwo(d)}`,
        dayNum: d,
        inCurrentMonth: false,
      });
    }

    return cells;
  }, [selectedMonth]);

  const todayDateObj = parseLocalDate(todayISO);
  const todayDayFormatted = padTwo(todayDateObj.getDate());
  const todayKhmerMonth = KHMER_MONTHS[todayDateObj.getMonth()] ?? '';
  const todayYear = todayDateObj.getFullYear();

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      aria-label="ប្រតិទិនប្រចាំខែ និងថ្ងៃនេះ"
      className="cosmic-glass rounded-3xl p-4 sm:p-5 transition-colors duration-200"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-slate-200/70 dark:border-sky-400/15">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-sky-500/15 dark:bg-sky-400/20 text-blue-600 dark:text-sky-300 flex items-center justify-center shrink-0">
            <CalendarIcon className="w-4 h-4" />
          </span>
          <h2 className="text-base sm:text-lg font-display font-bold text-slate-900 dark:text-white">
            ប្រតិទិនប្រចាំខែ
          </h2>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full cosmic-subcard px-1.5 py-1">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.12 }}
            onClick={() => handleMonthStep(-1)}
            aria-label="ខែមុន"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-sky-400/20 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </motion.button>
          <div className="min-w-[92px] text-center overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={selectedMonth}
                initial={{ opacity: 0, y: monthDirection * 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: monthDirection * -5 }}
                transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block px-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap"
              >
                {formatKhmerMonthYear(selectedMonth)}
              </motion.span>
            </AnimatePresence>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.12 }}
            onClick={() => handleMonthStep(1)}
            aria-label="ខែបន្ទាប់"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-sky-400/20 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Calendar Grid + Highlighted Electric-Blue Today Card */}
      <div className="pt-4 grid grid-cols-12 gap-3 sm:gap-4 items-stretch">
        <div className="col-span-8 flex flex-col justify-between overflow-hidden">
          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {WEEKDAY_SHORT.map((day) => (
              <div
                key={day}
                className="text-[10px] font-semibold tracking-wider text-slate-400 dark:text-sky-200/60 py-1"
              >
                {day}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false} custom={monthDirection}>
            <motion.div
              key={selectedMonth}
              custom={monthDirection}
              initial={{ opacity: 0, x: monthDirection * 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: monthDirection * -14 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-7 gap-y-1 gap-x-0.5 text-center"
            >
              {calendarCells.map(({ dateISO, dayNum, inCurrentMonth }) => {
                const record = recordsByDate.get(dateISO);
                const holiday = getHolidayByDate(dateISO);
                const isToday = dateISO === todayISO;
                const isLeave = record?.type === 'leave';

                return (
                  <motion.button
                    key={dateISO}
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ duration: 0.12 }}
                    onClick={() => onSelectDate(dateISO, record)}
                    aria-label={`${dateISO}${record ? ' (មានកំណត់ត្រា)' : ''}${
                      holiday ? ` - ${holiday.khmerName}` : ''
                    }`}
                    className={`relative mx-auto w-8 h-8 sm:w-9 sm:h-9 rounded-full flex flex-col items-center justify-center text-xs sm:text-sm font-mono tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      isToday
                        ? 'bg-gradient-to-br from-sky-400 to-blue-600 text-white font-bold ring-2 ring-sky-300/65 dark:ring-sky-300/45 shadow-[0_0_20px_rgba(56,189,248,0.68)]'
                        : !inCurrentMonth
                        ? 'text-slate-400/60 dark:text-slate-500/50 hover:bg-slate-100/70 dark:hover:bg-sky-400/10'
                        : record
                        ? 'bg-sky-500/10 dark:bg-sky-400/15 text-slate-900 dark:text-white font-semibold hover:bg-sky-500/20 dark:hover:bg-sky-400/25'
                        : holiday?.isOfficialHoliday
                        ? 'text-rose-600 dark:text-rose-300 font-medium hover:bg-rose-500/10'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-sky-400/15'
                    }`}
                  >
                    <span className="leading-none">{dayNum}</span>
                    {(record || holiday) && (
                      <span
                        className={`mt-0.5 w-1 h-1 rounded-full ${
                          isToday
                            ? 'bg-white'
                            : isLeave
                            ? 'bg-rose-500 dark:bg-rose-400'
                            : record
                            ? 'bg-emerald-500 dark:bg-sky-300'
                            : 'bg-amber-500 dark:bg-amber-300'
                        }`}
                      />
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Highlighted Electric-Blue Today Card */}
        <motion.button
          type="button"
          whileHover={{ y: -2, scale: 1.015 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          onClick={onOpenFullCalendar}
          aria-label="បើកប្រតិទិនថ្ងៃបុណ្យជាតិខ្មែរពេញលេញ"
          className="col-span-4 cosmic-today-card rounded-2xl p-3 sm:p-4 text-white relative overflow-hidden flex flex-col items-center justify-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-card-sheen"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/15 blur-xl"
          />
          <span className="relative z-10 text-[11px] sm:text-xs font-medium text-sky-100">
            {formatKhmerWeekday(todayISO)}
          </span>
          <span className="relative z-10 text-3xl sm:text-5xl font-display font-bold font-mono tabular-nums tracking-tight leading-none my-1.5 drop-shadow-[0_4px_12px_rgba(15,23,42,0.3)]">
            {todayDayFormatted}
          </span>
          <span className="relative z-10 text-[11px] sm:text-xs font-medium text-sky-100/95">
            {todayKhmerMonth} {todayYear}
          </span>
          <span className="relative z-10 mt-2 text-[10px] font-medium text-white/90 underline underline-offset-2 decoration-white/50">
            ប្រតិទិនពេញ →
          </span>

          {/* Botanical Leaf Accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            className="pointer-events-none absolute -bottom-2 -right-2 w-12 h-12 sm:w-14 sm:h-14 opacity-85 animate-leaf-sway"
          >
            <defs>
              <linearGradient id={leafGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id={leafVeinId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <path
              d="M54 58 C44 50 38 36 42 18 C31 24 22 36 22 50 C14 44 10 34 12 24 C18 32 24 44 26 58 Z"
              fill={`url(#${leafGradId})`}
            />
            <path
              d="M42 20 C39 34 40 46 47 56"
              stroke={`url(#${leafVeinId})`}
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </motion.button>
      </div>
    </motion.section>
  );
}
