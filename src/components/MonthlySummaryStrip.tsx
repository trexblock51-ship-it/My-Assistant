import { motion } from 'motion/react';
import type { MonthlySummary } from '../types/attendance';
import { formatKhmerMonthYear, minutesToDurationKhmer } from '../utils/time';
import { useAnimatedNumber } from '../utils/useAnimatedNumber';

interface MonthlySummaryStripProps {
  summary: MonthlySummary;
}

export function MonthlySummaryStrip({ summary }: MonthlySummaryStripProps) {
  const monthLabel = formatKhmerMonthYear(summary.monthKey);

  const animatedWorkDays = useAnimatedNumber(summary.workDays);
  const animatedOnTimeDays = useAnimatedNumber(summary.onTimeOrEarlyDays);
  const animatedLateMinutes = useAnimatedNumber(summary.totalLateMinutes);
  const animatedLateDays = useAnimatedNumber(summary.lateDays);
  const animatedOvertimeMinutes = useAnimatedNumber(summary.totalOvertimeMinutes);
  const animatedOvertimeDays = useAnimatedNumber(summary.overtimeDays);
  const animatedLeaveDays = useAnimatedNumber(summary.leaveDays);

  return (
    <section
      aria-label={`សង្ខេបប្រចាំ${monthLabel}`}
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2, delay: 0, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-1.5 transition-colors duration-200"
      >
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          ថ្ងៃមកធ្វើការ
        </div>
        <div className="text-xl sm:text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
          {animatedWorkDays}{' '}
          <span className="text-xs sm:text-sm font-sans font-medium text-slate-600 dark:text-slate-400">
            ថ្ងៃ
          </span>
        </div>
        <div className="text-xs text-emerald-700 dark:text-emerald-400">
          មកលឿន / ទាន់ពេល <span className="font-mono tabular-nums">{animatedOnTimeDays}</span> ថ្ងៃ
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-1.5 transition-colors duration-200"
      >
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          ពេលមកយឺតសរុប
        </div>
        <div className="text-xl sm:text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
          {minutesToDurationKhmer(animatedLateMinutes)}
        </div>
        <div
          className={`text-xs ${
            summary.lateDays > 0
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          មកយឺត <span className="font-mono tabular-nums">{animatedLateDays}</span> ថ្ងៃ
          {summary.totalLateMinutes > 0 && (
            <span className="font-mono tabular-nums"> · {animatedLateMinutes} នាទី</span>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-1.5 transition-colors duration-200"
      >
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          ម៉ោងបន្ថែម OT (ក្រោយ 17:00)
        </div>
        <div className="text-xl sm:text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
          {minutesToDurationKhmer(animatedOvertimeMinutes)}
        </div>
        <div
          className={`text-xs ${
            summary.overtimeDays > 0
              ? 'text-indigo-700 dark:text-indigo-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          OT <span className="font-mono tabular-nums">{animatedOvertimeDays}</span> ថ្ងៃ
          {summary.totalOvertimeMinutes > 0 && (
            <span className="font-mono tabular-nums"> · {animatedOvertimeMinutes} នាទី</span>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-1.5 transition-colors duration-200"
      >
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          ឈប់សម្រាក / សុំច្បាប់
        </div>
        <div className="text-xl sm:text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
          {animatedLeaveDays}{' '}
          <span className="text-xs sm:text-sm font-sans font-medium text-slate-600 dark:text-slate-400">
            ថ្ងៃ
          </span>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
          ក្នុង{monthLabel}
        </div>
      </motion.div>
    </section>
  );
}
