import { Check, Copy, Download, Printer } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type {
  AttendanceRecord,
  LeaveCategory,
  MonthlySummary,
} from '../types/attendance';
import {
  evaluateAfternoonArrival,
  evaluateArrival,
  evaluateDeparture,
  formatKhmerMonthYear,
  formatKhmerShortDate,
  formatKhmerWeekday,
  formatTime12h,
  LEAVE_CATEGORY_LABELS,
  minutesToDurationKhmer,
  WORK_END_TIME,
  WORK_START_TIME,
} from '../utils/time';
import { useAnimatedNumber } from '../utils/useAnimatedNumber';
import { LogbookSection } from './LogbookSection';
import { MonthlySummaryStrip } from './MonthlySummaryStrip';

interface MonthlyAnalyticsViewProps {
  records: AttendanceRecord[];
  selectedMonth: string;
  summary: MonthlySummary;
  onChangeMonth: (monthKey: string) => void;
  onExportCsv: () => void;
  onCopySummary: () => Promise<boolean> | boolean;
  onPrintReport: () => void;
  onAddEntry: () => void;
  onEditEntry: (record: AttendanceRecord) => void;
  onDeleteEntry: (date: string) => void;
}

const LEAVE_CATEGORIES: LeaveCategory[] = [
  'sick',
  'personal',
  'annual',
  'holiday',
  'other',
];

type DailyReportFilter = 'all' | 'late' | 'overtime' | 'early_ontime';

export function MonthlyAnalyticsView({
  records,
  selectedMonth,
  summary,
  onChangeMonth,
  onExportCsv,
  onCopySummary,
  onPrintReport,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
}: MonthlyAnalyticsViewProps) {
  const [dailyFilter, setDailyFilter] = useState<DailyReportFilter>('all');
  const [copiedJustNow, setCopiedJustNow] = useState(false);

  const monthLabel = formatKhmerMonthYear(selectedMonth);
  const punctualityRate =
    summary.workDays > 0
      ? Math.round((summary.onTimeOrEarlyDays / summary.workDays) * 100)
      : 0;
  const animatedPunctualityRate = useAnimatedNumber(punctualityRate, 360);

  const avgWorkedMinutes =
    summary.completedDays > 0
      ? Math.round(summary.totalWorkedMinutes / summary.completedDays)
      : 0;

  const workEntries = records
    .filter((r) => r.date.startsWith(`${selectedMonth}-`) && r.type === 'work')
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((record) => {
      const arrival = evaluateArrival(record.checkIn);
      const afternoonArrival = evaluateAfternoonArrival(record.breakIn);
      const departure = evaluateDeparture(record.checkOut);
      const lateMinutes =
        (arrival.status === 'late' ? arrival.diffMinutes : 0) +
        (afternoonArrival.status === 'late' ? afternoonArrival.diffMinutes : 0);
      const otMinutes =
        departure.status === 'overtime' ? departure.diffMinutes : 0;
      return {
        record,
        arrival,
        afternoonArrival,
        departure,
        lateMinutes,
        otMinutes,
      };
    });

  const filteredDailyEntries = workEntries.filter(
    ({ arrival, lateMinutes, otMinutes }) => {
      if (dailyFilter === 'late') return lateMinutes > 0;
      if (dailyFilter === 'overtime') return otMinutes > 0;
      if (dailyFilter === 'early_ontime') {
        return (
          lateMinutes === 0 &&
          (arrival.status === 'early' || arrival.status === 'ontime')
        );
      }
      return true;
    }
  );

  const maxDailyMetricMinutes = Math.max(
    30,
    ...workEntries.map(({ lateMinutes, otMinutes }) =>
      Math.max(lateMinutes, otMinutes)
    )
  );

  const handleCopyClick = async () => {
    const ok = await onCopySummary();
    if (ok) {
      setCopiedJustNow(true);
      window.setTimeout(() => setCopiedJustNow(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors duration-200">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-50">
            របាយការណ៍សង្ខេបប្រចាំ{monthLabel}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            ម៉ោងស្តង់ដារ {formatTime12h(WORK_START_TIME)} – {formatTime12h(WORK_END_TIME)} ·{' '}
            គណនាមកយឺត និងនាទី OT ប្រចាំថ្ងៃ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.14 }}
            onClick={handleCopyClick}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedJustNow ? (
              <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4 shrink-0" />
            )}
            <span>{copiedJustNow ? 'បានចម្លងរួច!' : 'ចម្លងសារផ្ញើមេ'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.14 }}
            onClick={onPrintReport}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>បោះពុម្ព / PDF</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.14 }}
            onClick={onExportCsv}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>ទាញយក CSV</span>
          </motion.button>
        </div>
      </div>

      <MonthlySummaryStrip summary={summary} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Punctuality & Hours Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 transition-colors duration-200"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              ការវិភាគភាពទៀងទាត់ និងម៉ោងធ្វើការ
            </h2>
            <span className="text-sm font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400">
              {animatedPunctualityRate}% ទាន់ពេល
            </span>
          </div>

          <div className="space-y-2">
            <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                key={`punctuality-${selectedMonth}-${punctualityRate}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: punctualityRate / 100 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full bg-emerald-600 dark:bg-emerald-500 rounded-full"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>មកលឿន / ទាន់ពេល ({summary.onTimeOrEarlyDays} ថ្ងៃ)</span>
              <span>មកយឺត ({summary.lateDays} ថ្ងៃ)</span>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">ម៉ោងធ្វើការសរុបក្នុងខែ</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {minutesToDurationKhmer(summary.totalWorkedMinutes)}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">
                មធ្យមភាគម៉ោងធ្វើការក្នុងមួយថ្ងៃ
              </span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {summary.completedDays > 0 ? minutesToDurationKhmer(avgWorkedMinutes) : '—'}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">
                សរុបនាទីមកយឺត (ព្រឹក + រសៀល)
              </span>
              <span
                className={`font-mono tabular-nums font-semibold ${
                  summary.totalLateMinutes > 0
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {minutesToDurationKhmer(summary.totalLateMinutes)}
                {summary.totalLateMinutes >= 60
                  ? ` (${summary.totalLateMinutes} នាទី)`
                  : ''}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-400">
                សរុបនាទី OT ក្រោយ {formatTime12h(WORK_END_TIME)}
              </span>
              <span className="font-mono tabular-nums font-semibold text-indigo-700 dark:text-indigo-400">
                {minutesToDurationKhmer(summary.totalOvertimeMinutes)}
                {summary.totalOvertimeMinutes >= 60
                  ? ` (${summary.totalOvertimeMinutes} នាទី)`
                  : ''}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Leave Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 transition-colors duration-200"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              សង្ខេបថ្ងៃឈប់សម្រាក និងសុំច្បាប់
            </h2>
            <span className="text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
              សរុប {summary.leaveDays} ថ្ងៃ
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {LEAVE_CATEGORIES.map((category) => {
              const count = summary.leaveByCategory[category];
              return (
                <div key={category} className="py-3 flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-400">
                    {LEAVE_CATEGORY_LABELS[category]}
                  </span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      count > 0
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count} ថ្ងៃ
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Daily Late & OT Report Breakdown */}
      <section
        aria-label="របាយការណ៍ប្រចាំថ្ងៃ ការគណនាមកយឺត និងនាទី OT"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5 transition-colors duration-200"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              របាយការណ៍ប្រចាំថ្ងៃ៖ ការគណនានាទីមកយឺត និងនាទី OT
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              គណនា{' '}
              <span className="text-amber-700 dark:text-amber-400 font-medium">
                នាទីមកយឺត
              </span>{' '}
              (ព្រឹក/រសៀល) និង{' '}
              <span className="text-indigo-700 dark:text-indigo-400 font-medium">
                នាទី OT
              </span>{' '}
              (ក្រោយ {formatTime12h(WORK_END_TIME)}) · ចូលមុនម៉ោងបង្ហាញត្រឹម «មកលឿន»
            </p>
          </div>

          <div
            role="tablist"
            aria-label="ត្រងរបាយការណ៍ប្រចាំថ្ងៃ"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start overflow-x-auto max-w-full"
          >
            {(
              [
                { key: 'all', label: `ទាំងអស់ (${workEntries.length})` },
                { key: 'late', label: `មកយឺត (${summary.lateDays})` },
                { key: 'overtime', label: `មាន OT (${summary.overtimeDays})` },
                {
                  key: 'early_ontime',
                  label: `មកលឿន/ទាន់ពេល (${summary.onTimeOrEarlyDays})`,
                },
              ] as const
            ).map((tab) => {
              const isSelected = dailyFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setDailyFilter(tab.key)}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="punctuality-filter-pill"
                      transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                      className="absolute inset-0 bg-white dark:bg-slate-900 rounded-md shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredDailyEntries.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {workEntries.length === 0
                ? `មិនទាន់មានកំណត់ត្រាម៉ោងធ្វើការសម្រាប់${monthLabel}ទេ`
                : 'មិនមានថ្ងៃត្រូវនឹងការត្រងនេះទេ'}
            </p>
            {workEntries.length === 0 && (
              <button
                type="button"
                onClick={onAddEntry}
                className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                + បន្ថែមកំណត់ត្រាវត្តមាន
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDailyEntries.map(
                (
                  {
                    record,
                    arrival,
                    afternoonArrival,
                    departure,
                    lateMinutes,
                    otMinutes,
                  },
                  index
                ) => {
                  const lateBarPct =
                    lateMinutes > 0
                      ? Math.max(
                          6,
                          Math.min(
                            100,
                            Math.round((lateMinutes / maxDailyMetricMinutes) * 100)
                          )
                        )
                      : 0;
                  const otBarPct =
                    otMinutes > 0
                      ? Math.max(
                          6,
                          Math.min(
                            100,
                            Math.round((otMinutes / maxDailyMetricMinutes) * 100)
                          )
                        )
                      : 0;

                  const arrivalBadge =
                    lateMinutes > 0
                      ? arrival.status === 'late' && afternoonArrival.status === 'late'
                        ? `${arrival.label} · ${afternoonArrival.label}`
                        : arrival.status === 'late'
                        ? arrival.label
                        : afternoonArrival.label
                      : arrival.status === 'early'
                      ? 'មកលឿន'
                      : arrival.status === 'ontime'
                      ? 'ទាន់ពេល'
                      : 'មិនទាន់កត់ត្រា';

                  const barDelay = Math.min(index * 0.025, 0.22);

                  return (
                    <motion.button
                      key={record.date}
                      type="button"
                      whileTap={{ scale: 0.994 }}
                      transition={{ duration: 0.12 }}
                      onClick={() => onEditEntry(record)}
                      className="w-full py-3.5 px-2 -mx-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left grid grid-cols-1 sm:grid-cols-12 items-center gap-3 sm:gap-4 cursor-pointer"
                    >
                      {/* Date, Check-in/out & Arrival Status */}
                      <div className="sm:col-span-5 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {formatKhmerShortDate(record.date)} ·{' '}
                            {formatKhmerWeekday(record.date)}
                          </span>
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                              lateMinutes > 0
                                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400'
                                : arrival.status === 'none'
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {arrivalBadge}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          ចូល {formatTime12h(record.checkIn)}
                          {record.breakIn ? ` · រសៀល ${formatTime12h(record.breakIn)}` : ''}
                          {record.checkOut ? ` · ចេញ ${formatTime12h(record.checkOut)}` : ''}
                          {departure.status === 'early' ? ` · ${departure.label}` : ''}
                        </div>
                      </div>

                      {/* Visual Late vs OT Bars */}
                      <div className="sm:col-span-4 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 w-11 shrink-0">
                            មកយឺត
                          </span>
                          <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            {lateMinutes > 0 && (
                              <div className="h-full" style={{ width: `${lateBarPct}%` }}>
                                <motion.div
                                  initial={{ scaleX: 0 }}
                                  animate={{ scaleX: 1 }}
                                  transition={{
                                    duration: 0.36,
                                    delay: barDelay,
                                    ease: [0.16, 1, 0.3, 1],
                                  }}
                                  style={{ transformOrigin: 'left' }}
                                  className="h-full w-full bg-amber-600 dark:bg-amber-500 rounded-full"
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 w-11 shrink-0">
                            OT
                          </span>
                          <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            {otMinutes > 0 && (
                              <div className="h-full" style={{ width: `${otBarPct}%` }}>
                                <motion.div
                                  initial={{ scaleX: 0 }}
                                  animate={{ scaleX: 1 }}
                                  transition={{
                                    duration: 0.36,
                                    delay: barDelay,
                                    ease: [0.16, 1, 0.3, 1],
                                  }}
                                  style={{ transformOrigin: 'left' }}
                                  className="h-full w-full bg-indigo-600 dark:bg-indigo-500 rounded-full"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Exact Late & OT Minutes Readout */}
                      <div className="sm:col-span-3 flex sm:flex-col items-center sm:items-end justify-between gap-2 text-right font-mono tabular-nums text-xs">
                        <div
                          className={`font-semibold ${
                            lateMinutes > 0
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          មកយឺត៖ {lateMinutes} នាទី
                        </div>
                        <div
                          className={`font-semibold ${
                            otMinutes > 0
                              ? 'text-indigo-700 dark:text-indigo-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          OT៖ {otMinutes} នាទី
                        </div>
                      </div>
                    </motion.button>
                  );
                }
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="font-medium text-slate-600 dark:text-slate-400">
                សរុបប្រចាំ{monthLabel}៖
              </span>
              <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums font-semibold">
                <span className="text-amber-700 dark:text-amber-400">
                  មកយឺតសរុប {summary.totalLateMinutes} នាទី (
                  {minutesToDurationKhmer(summary.totalLateMinutes)})
                </span>
                <span className="text-indigo-700 dark:text-indigo-400">
                  OT សរុប {summary.totalOvertimeMinutes} នាទី (
                  {minutesToDurationKhmer(summary.totalOvertimeMinutes)})
                </span>
              </div>
            </div>
          </>
        )}
      </section>

      <LogbookSection
        records={records}
        selectedMonth={selectedMonth}
        onChangeMonth={onChangeMonth}
        onAddEntry={onAddEntry}
        onEditEntry={onEditEntry}
        onDeleteEntry={onDeleteEntry}
      />
    </div>
  );
}
