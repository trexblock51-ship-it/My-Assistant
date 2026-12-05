import { BarChart2, CalendarOff, Check, Clock, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { useId } from 'react';
import type { MonthlySummary } from '../types/attendance';
import { formatKhmerMonthYear, minutesToDurationKhmer } from '../utils/time';
import { useAnimatedNumber } from '../utils/useAnimatedNumber';

interface MonthlySummaryStripProps {
  summary: MonthlySummary;
}

export function MonthlySummaryStrip({ summary }: MonthlySummaryStripProps) {
  const monthLabel = formatKhmerMonthYear(summary.monthKey);
  const calGradId = useId();
  const baseGradId = useId();
  const leafGradId = useId();

  const punctualityPct =
    summary.workDays > 0
      ? Math.round((summary.onTimeOrEarlyDays / summary.workDays) * 100)
      : 100;

  const animatedWorkDays = useAnimatedNumber(summary.workDays);
  const animatedWorkedMinutes = useAnimatedNumber(summary.totalWorkedMinutes);
  const animatedPunctualityPct = useAnimatedNumber(punctualityPct);
  const animatedOvertimeMinutes = useAnimatedNumber(summary.totalOvertimeMinutes);
  const animatedLeaveDays = useAnimatedNumber(summary.leaveDays);
  const animatedLateMinutes = useAnimatedNumber(summary.totalLateMinutes);

  const workedHoursCompact =
    summary.totalWorkedMinutes >= 60
      ? `${Math.floor(animatedWorkedMinutes / 60)}h`
      : `${animatedWorkedMinutes}m`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28, delay: 0.1 }}
      aria-label={`ស្ថិតិការងារ ${monthLabel}`}
      className="cosmic-glass rounded-3xl p-4 sm:p-5 transition-colors duration-200 overflow-hidden"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-sky-500/15 dark:bg-sky-400/20 text-blue-600 dark:text-sky-300 flex items-center justify-center shrink-0">
            <BarChart2 className="w-4 h-4" />
          </span>
          <h2 className="text-base sm:text-lg font-display font-bold text-slate-900 dark:text-white">
            ស្ថិតិការងារ
          </h2>
        </div>

        <span className="px-3 py-1 rounded-full cosmic-subcard text-xs font-medium text-slate-700 dark:text-sky-200 whitespace-nowrap">
          {monthLabel}
        </span>
      </div>

      {/* KPI Tiles + Decorative 3D-Styled Calendar-Clock-Plant SVG Accent */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
        <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {/* KPI 1: Work Days */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3, scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 320, damping: 25, delay: 0.08 }}
            className="cosmic-subcard cosmic-kpi-glow rounded-2xl p-3 sm:p-3.5 flex flex-col items-center text-center gap-1.5 relative overflow-hidden"
          >
            <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shadow-[0_0_16px_-4px_rgba(16,185,129,0.4)]">
              <Check className="w-4 h-4" strokeWidth={2.5} />
            </span>
            <div className="text-xl sm:text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white leading-tight">
              {animatedWorkDays}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-sky-200/80">
              ថ្ងៃធ្វើការ
            </div>
          </motion.div>

          {/* KPI 2: Total Worked Hours */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3, scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 320, damping: 25, delay: 0.125 }}
            className="cosmic-subcard cosmic-kpi-glow rounded-2xl p-3 sm:p-3.5 flex flex-col items-center text-center gap-1.5 relative overflow-hidden"
            title={`សរុប ${minutesToDurationKhmer(summary.totalWorkedMinutes)} · យឺត ${minutesToDurationKhmer(summary.totalLateMinutes)}`}
          >
            <span className="w-8 h-8 rounded-full bg-sky-500/20 text-blue-600 dark:text-sky-300 flex items-center justify-center shadow-[0_0_16px_-4px_rgba(56,189,248,0.45)]">
              <Clock className="w-4 h-4" />
            </span>
            <div className="text-xl sm:text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white leading-tight">
              {workedHoursCompact}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-sky-200/80 truncate max-w-full">
              សរុបម៉ោង
              {summary.totalLateMinutes > 0 && (
                <span className="text-amber-600 dark:text-amber-300">
                  {' '}
                  · យឺត {animatedLateMinutes}m
                </span>
              )}
            </div>
          </motion.div>

          {/* KPI 3: Punctuality Rate & OT */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3, scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 320, damping: 25, delay: 0.17 }}
            className="cosmic-subcard cosmic-kpi-glow rounded-2xl p-3 sm:p-3.5 flex flex-col items-center text-center gap-1.5 relative overflow-hidden"
            title={`OT សរុប៖ ${minutesToDurationKhmer(summary.totalOvertimeMinutes)}`}
          >
            <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shadow-[0_0_16px_-4px_rgba(16,185,129,0.4)]">
              <TrendingUp className="w-4 h-4" />
            </span>
            <div className="text-xl sm:text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white leading-tight">
              {summary.workDays > 0 ? `${animatedPunctualityPct}%` : '—'}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-sky-200/80 truncate max-w-full">
              អត្រាទាន់ពេល
              {summary.totalOvertimeMinutes > 0 && (
                <span className="text-indigo-600 dark:text-indigo-300">
                  {' '}
                  · OT {Math.floor(animatedOvertimeMinutes / 60)}h
                </span>
              )}
            </div>
          </motion.div>

          {/* KPI 4: Leave / OT Summary */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3, scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 320, damping: 25, delay: 0.215 }}
            className="cosmic-subcard cosmic-kpi-glow rounded-2xl p-3 sm:p-3.5 flex flex-col items-center text-center gap-1.5 relative overflow-hidden"
          >
            <span className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 flex items-center justify-center shadow-[0_0_16px_-4px_rgba(245,158,11,0.4)]">
              <CalendarOff className="w-4 h-4" />
            </span>
            <div className="text-xl sm:text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white leading-tight">
              {animatedLeaveDays}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-sky-200/80">
              ឈប់សម្រាក / ច្បាប់
            </div>
          </motion.div>
        </div>

        {/* 3D-Styled Calendar + Clock + Plant SVG Illustration */}
        <div className="hidden lg:flex lg:col-span-3 items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 180 124"
            className="w-44 h-28 drop-shadow-[0_12px_20px_rgba(37,99,235,0.28)] animate-cosmic-float"
          >
            <defs>
              <linearGradient id={baseGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.35" />
              </linearGradient>
              <linearGradient id={calGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="100%" stopColor="#bfdbfe" />
              </linearGradient>
              <linearGradient id={leafGradId} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0f766e" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>

            {/* Glowing Disc Base */}
            <ellipse cx="90" cy="108" rx="76" ry="12" fill={`url(#${baseGradId})`} />

            {/* Tilted Calendar Card */}
            <g transform="translate(22 14) rotate(-8 40 40)">
              <rect
                x="4"
                y="12"
                width="74"
                height="66"
                rx="12"
                fill={`url(#${calGradId})`}
              />
              <path
                d="M4 24 C4 17.4 9.4 12 16 12 H66 C72.6 12 78 17.4 78 24 V30 H4 Z"
                fill="#2563eb"
              />
              <rect x="20" y="6" width="6" height="14" rx="3" fill="#60a5fa" />
              <rect x="38" y="6" width="6" height="14" rx="3" fill="#60a5fa" />
              <rect x="56" y="6" width="6" height="14" rx="3" fill="#60a5fa" />
              {/* Check Grid */}
              <rect x="14" y="38" width="13" height="11" rx="3" fill="#3b82f6" />
              <rect x="34" y="38" width="13" height="11" rx="3" fill="#3b82f6" />
              <rect x="54" y="38" width="13" height="11" rx="3" fill="#3b82f6" />
              <rect x="14" y="55" width="13" height="11" rx="3" fill="#3b82f6" />
              <rect x="34" y="55" width="13" height="11" rx="3" fill="#3b82f6" />
              <rect x="54" y="55" width="13" height="11" rx="3" fill="#93c5fd" />
            </g>

            {/* Potted Plant */}
            <g transform="translate(114 26)">
              <path
                d="M22 48 C10 38 6 22 18 12 C24 22 24 36 22 48 Z"
                fill={`url(#${leafGradId})`}
              />
              <path
                d="M22 48 C24 32 32 16 44 10 C42 26 32 40 22 48 Z"
                fill={`url(#${leafGradId})`}
              />
              <path
                d="M12 46 H34 L31 74 C30.7 76.5 28.6 78 26 78 H20 C17.4 78 15.3 76.5 15 74 Z"
                fill="#cbd5e1"
              />
            </g>

            {/* Foreground Clock */}
            <g transform="translate(92 64)">
              <circle cx="22" cy="22" r="22" fill="#1e40af" />
              <circle cx="22" cy="22" r="17" fill="#f8fafc" />
              <path
                d="M22 12 V22 L29 26"
                stroke="#1d4ed8"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <circle cx="22" cy="22" r="2.5" fill="#2563eb" />
            </g>
          </svg>
        </div>
      </div>
    </motion.section>
  );
}
