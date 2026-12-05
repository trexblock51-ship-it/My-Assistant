import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CalendarOff,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  DoorOpen,
  Landmark,
  LogIn,
  LogOut,
  Pause,
  Pencil,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { AttendanceRecord } from '../types/attendance';
import { getHolidayByDate } from '../utils/khmerHolidays';
import {
  calculateWorkedMinutes,
  evaluateAfternoonArrival,
  evaluateArrival,
  evaluateDeparture,
  formatKhmerFullDate,
  formatLiveClockParts,
  formatTime12h,
  getTimeNowHHMM,
  LEAVE_CATEGORY_LABELS,
  LUNCH_END_MINUTES,
  LUNCH_END_TIME,
  LUNCH_START_MINUTES,
  LUNCH_START_TIME,
  minutesToDurationKhmer,
  STANDARD_SHIFT_MINUTES,
  timeStringToMinutes,
  WORK_END_MINUTES,
  WORK_END_TIME,
  WORK_START_TIME,
} from '../utils/time';

interface TodayConsoleProps {
  todayISO: string;
  todayRecord: AttendanceRecord | undefined;
  accountOwner?: string | null;
  compactSplit?: boolean;
  onCheckInNow: () => void;
  onAfternoonCheckInNow: () => void;
  onCheckOutNow: (note: string) => void;
  onSaveTodayNote: (note: string) => void;
  onOpenLeaveModal: () => void;
  onOpenEditToday: () => void;
}

const RING_SIZE = 60;
const RING_STROKE = 4.5;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function TodayConsole({
  todayISO,
  todayRecord,
  accountOwner,
  compactSplit = false,
  onCheckInNow,
  onAfternoonCheckInNow,
  onCheckOutNow,
  onSaveTodayNote,
  onOpenLeaveModal,
  onOpenEditToday,
}: TodayConsoleProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [draftNote, setDraftNote] = useState<string>(() => todayRecord?.note ?? '');

  useEffect(() => {
    setDraftNote(todayRecord?.note ?? '');
  }, [todayISO, todayRecord?.date, todayRecord?.note]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const currentHHMM = getTimeNowHHMM(now);
  const currentMinutes = timeStringToMinutes(currentHHMM) ?? 0;

  const isLeave = todayRecord?.type === 'leave';
  const hasCheckedIn = Boolean(todayRecord?.type === 'work' && todayRecord.checkIn);
  const hasAfternoonCheckIn = Boolean(todayRecord?.type === 'work' && todayRecord.breakIn);
  const hasCheckedOut = Boolean(todayRecord?.type === 'work' && todayRecord.checkOut);
  const hasUnsavedNote = Boolean(
    todayRecord && draftNote.trim() !== (todayRecord.note ?? '').trim()
  );

  const arrival = evaluateArrival(todayRecord?.checkIn ?? null);
  const afternoonArrival = evaluateAfternoonArrival(todayRecord?.breakIn ?? null);
  const departure = evaluateDeparture(todayRecord?.checkOut ?? null);

  const workedMinutes = calculateWorkedMinutes(
    todayRecord?.checkIn ?? null,
    todayRecord?.checkOut ?? null,
    todayRecord?.breakIn ?? null
  );

  const liveElapsedMinutes =
    hasCheckedIn && !hasCheckedOut && todayRecord?.checkIn
      ? calculateWorkedMinutes(
          todayRecord.checkIn,
          currentHHMM,
          todayRecord.breakIn ?? null
        )
      : null;

  const isCurrentlyLunchBreak =
    !hasAfternoonCheckIn &&
    currentMinutes >= LUNCH_START_MINUTES &&
    currentMinutes < LUNCH_END_MINUTES;

  const liveOvertimeMinutes =
    hasCheckedIn && !hasCheckedOut && currentMinutes > WORK_END_MINUTES
      ? currentMinutes - WORK_END_MINUTES
      : 0;

  const remainingToShiftEndMinutes = Math.max(0, WORK_END_MINUTES - currentMinutes);
  const remainingCheckoutText =
    remainingToShiftEndMinutes >= 60
      ? `នៅសល់ ${Math.ceil(remainingToShiftEndMinutes / 60)}h`
      : `នៅសល់ ${remainingToShiftEndMinutes}m`;

  const liveArrivalPreview = evaluateArrival(currentHHMM);
  const liveAfternoonPreview = evaluateAfternoonArrival(currentHHMM);

  // Shift completion progress for the circular gauge (0..1)
  const shiftMinutesForRing = isLeave
    ? 0
    : hasCheckedOut && workedMinutes !== null
    ? workedMinutes
    : hasCheckedIn && liveElapsedMinutes !== null
    ? liveElapsedMinutes
    : 0;

  const shiftRatio = Math.max(0, Math.min(1, shiftMinutesForRing / STANDARD_SHIFT_MINUTES));
  const shiftPercent = Math.round(shiftRatio * 100);
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - shiftRatio);

  const ringStrokeClass = isLeave
    ? 'text-rose-500 dark:text-rose-400'
    : hasCheckedOut
    ? departure.status === 'overtime'
      ? 'text-indigo-500 dark:text-indigo-400'
      : 'text-emerald-500 dark:text-emerald-400'
    : hasCheckedIn
    ? 'text-blue-600 dark:text-sky-400'
    : 'text-slate-300 dark:text-slate-700';

  const statusTransitionKey = isLeave
    ? `leave-${todayRecord?.leaveCategory ?? 'none'}`
    : !hasCheckedIn
    ? `pre-${liveArrivalPreview.status}`
    : !hasAfternoonCheckIn && !hasCheckedOut
    ? `morning-${todayRecord?.checkIn}`
    : !hasCheckedOut
    ? `afternoon-${todayRecord?.breakIn}`
    : `done-${todayRecord?.checkOut}`;

  const renderPreCheckInGuidance = () => {
    const start12 = formatTime12h(WORK_START_TIME);
    if (liveArrivalPreview.status === 'early') {
      return (
        <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            បើចូលឥឡូវនេះ៖{' '}
            <strong className="font-semibold">
              {liveArrivalPreview.label}
            </strong>{' '}
            (មុនម៉ោង {start12})
          </span>
        </div>
      );
    }
    if (liveArrivalPreview.status === 'ontime') {
      return (
        <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            បើចូលឥឡូវនេះ៖ <strong className="font-semibold">ទាន់ពេលល្មម</strong> ({start12})
          </span>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>
          បើចូលឥឡូវនេះ៖{' '}
          <strong className="font-semibold font-mono tabular-nums">
            {liveArrivalPreview.label}
          </strong>{' '}
          (ហួសម៉ោង {start12})
        </span>
      </div>
    );
  };

  const liveClock = formatLiveClockParts(now);
  const isSlot1Active = !isLeave && !hasCheckedIn;
  const isSlot2Active = !isLeave && hasCheckedIn && !hasAfternoonCheckIn && !hasCheckedOut;
  const isSlot3Active = !isLeave && hasCheckedIn && hasAfternoonCheckIn && !hasCheckedOut;

  return (
    <section
      aria-label="កត់ត្រាវត្តមានថ្ងៃនេះ"
      className={`grid grid-cols-1 ${
        compactSplit ? 'lg:grid-cols-12 xl:grid-cols-1' : 'lg:grid-cols-12'
      } gap-5 sm:gap-6 items-stretch`}
    >
      {/* Left: Work Schedule 3-Column Strip + Live Clock & Primary Actions */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 310, damping: 28, delay: 0.05 }}
        className={`${
          compactSplit ? 'lg:col-span-7 xl:col-span-1' : 'lg:col-span-7'
        } cosmic-glass rounded-3xl p-4 sm:p-6 flex flex-col justify-between gap-5 transition-colors duration-200`}
      >
        {/* 3-Column Work Schedule Strip (កាលវិភាគការងារ) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-sky-500/15 dark:bg-sky-400/20 text-blue-600 dark:text-sky-300 flex items-center justify-center shrink-0">
                <Briefcase className="w-4 h-4" />
              </span>
              <h2 className="text-base sm:text-lg font-display font-bold text-slate-900 dark:text-white">
                កាលវិភាគការងារ
              </h2>
            </div>

            <button
              type="button"
              onClick={onOpenEditToday}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-blue-600 dark:text-sky-300 hover:text-blue-700 dark:hover:text-sky-200 transition-colors whitespace-nowrap cursor-pointer min-h-[36px] px-2 rounded-lg"
            >
              <span>មើលបន្ថែម</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {/* Slot 1: Morning Check-In */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26, delay: 0.04 }}
              className={`cosmic-subcard rounded-2xl p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-between gap-2 relative overflow-hidden transition-colors ${
                isSlot1Active ? 'cosmic-slot-active' : ''
              }`}
            >
              {isSlot1Active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(56,189,248,0.16),transparent_72%)]"
                />
              )}
              <span
                className={`relative z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-sm transition-colors ${
                  hasCheckedIn
                    ? 'bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-sky-500/40'
                    : 'bg-sky-500/15 dark:bg-sky-400/20 text-blue-600 dark:text-sky-300'
                }`}
              >
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <div className="relative z-10 space-y-0.5">
                <div className="text-[10px] sm:text-xs text-slate-500 dark:text-sky-200/75 font-medium leading-tight">
                  ម៉ោងចូលធ្វើការ
                </div>
                <div className="text-xs sm:text-base font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                  {isLeave
                    ? 'សម្រាក'
                    : formatTime12h(todayRecord?.checkIn ?? WORK_START_TIME)}
                </div>
              </div>
              <div className="relative z-10 flex items-center justify-center min-h-[30px]">
                <AnimatePresence mode="wait" initial={false}>
                  {isLeave ? (
                    <motion.span
                      key="slot1-leave"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 text-[10px] sm:text-[11px] font-medium"
                    >
                      សុំច្បាប់
                    </motion.span>
                  ) : hasCheckedIn ? (
                    <motion.span
                      key="slot1-done"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-[10px] sm:text-[11px] font-semibold"
                    >
                      <Check className="w-3 h-3 shrink-0" />
                      <span>បានចូលហើយ</span>
                    </motion.span>
                  ) : (
                    <motion.button
                      key="slot1-cta"
                      type="button"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => {
                        setDraftNote('');
                        onCheckInNow();
                      }}
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1 min-h-[30px] rounded-full cosmic-tile-active text-white text-[10px] sm:text-[11px] font-semibold cursor-pointer"
                    >
                      <span>ចុចចូល</span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Slot 2: Midday Break / Afternoon Return */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26, delay: 0.09 }}
              className={`cosmic-subcard rounded-2xl p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-between gap-2 relative overflow-hidden transition-colors ${
                isSlot2Active ? 'cosmic-slot-active' : ''
              }`}
            >
              {isSlot2Active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.18),transparent_72%)]"
                />
              )}
              <span
                className={`relative z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-sm transition-colors ${
                  hasAfternoonCheckIn
                    ? 'bg-gradient-to-br from-indigo-400 to-violet-600 text-white shadow-indigo-500/40'
                    : 'bg-indigo-500/15 dark:bg-indigo-400/20 text-indigo-600 dark:text-indigo-200'
                }`}
              >
                <Coffee className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <div className="relative z-10 space-y-0.5">
                <div className="text-[10px] sm:text-xs text-slate-500 dark:text-sky-200/75 font-medium leading-tight">
                  ម៉ោងសម្រាក
                </div>
                <div className="text-xs sm:text-base font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                  {isLeave
                    ? '—'
                    : formatTime12h(todayRecord?.breakIn ?? LUNCH_END_TIME)}
                </div>
              </div>
              <div className="relative z-10 flex items-center justify-center min-h-[30px]">
                <AnimatePresence mode="wait" initial={false}>
                  {isLeave ? (
                    <motion.span
                      key="slot2-leave"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center px-2 py-1 rounded-full bg-slate-500/15 text-slate-500 dark:text-slate-400 text-[10px] sm:text-[11px] font-medium"
                    >
                      —
                    </motion.span>
                  ) : hasAfternoonCheckIn ? (
                    <motion.span
                      key="slot2-done"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/35 text-indigo-700 dark:text-indigo-200 text-[10px] sm:text-[11px] font-semibold"
                    >
                      <Check className="w-3 h-3 shrink-0" />
                      <span>ចូលរសៀល</span>
                    </motion.span>
                  ) : hasCheckedIn && !hasCheckedOut ? (
                    <motion.button
                      key="slot2-cta"
                      type="button"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ duration: 0.14 }}
                      onClick={onAfternoonCheckInNow}
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1 min-h-[30px] rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] sm:text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      <Pause className="w-3 h-3 shrink-0" />
                      <span>ចូលវិញ</span>
                    </motion.button>
                  ) : (
                    <motion.span
                      key="slot2-idle"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-700 dark:text-indigo-200 text-[10px] sm:text-[11px] font-semibold"
                    >
                      <Pause className="w-3 h-3 shrink-0" />
                      <span>សម្រាក</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Slot 3: Check-Out */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26, delay: 0.14 }}
              className={`cosmic-subcard rounded-2xl p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-between gap-2 relative overflow-hidden transition-colors ${
                isSlot3Active ? 'cosmic-slot-active' : ''
              }`}
            >
              {isSlot3Active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,158,11,0.16),transparent_72%)]"
                />
              )}
              <span
                className={`relative z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-sm transition-colors ${
                  hasCheckedOut
                    ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-500/40'
                    : 'bg-amber-500/15 dark:bg-amber-400/20 text-amber-600 dark:text-amber-300'
                }`}
              >
                <DoorOpen className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <div className="relative z-10 space-y-0.5">
                <div className="text-[10px] sm:text-xs text-slate-500 dark:text-sky-200/75 font-medium leading-tight">
                  ម៉ោងចេញធ្វើការ
                </div>
                <div className="text-xs sm:text-base font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                  {isLeave
                    ? '—'
                    : formatTime12h(todayRecord?.checkOut ?? WORK_END_TIME)}
                </div>
              </div>
              <div className="relative z-10 flex items-center justify-center min-h-[30px]">
                <AnimatePresence mode="wait" initial={false}>
                  {isLeave ? (
                    <motion.span
                      key="slot3-leave"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center px-2 py-1 rounded-full bg-slate-500/15 text-slate-500 dark:text-slate-400 text-[10px] sm:text-[11px] font-medium"
                    >
                      —
                    </motion.span>
                  ) : hasCheckedOut ? (
                    <motion.span
                      key="slot3-done"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-[10px] sm:text-[11px] font-semibold"
                    >
                      <Check className="w-3 h-3 shrink-0" />
                      <span>បានចេញ</span>
                    </motion.span>
                  ) : hasCheckedIn ? (
                    <motion.button
                      key="slot3-cta"
                      type="button"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => onCheckOutNow(draftNote)}
                      className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1 min-h-[30px] rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-700 dark:text-amber-300 text-[10px] sm:text-[11px] font-semibold font-mono tabular-nums cursor-pointer transition-colors"
                    >
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>
                        {remainingToShiftEndMinutes > 0
                          ? remainingCheckoutText
                          : 'ចុចចេញ'}
                      </span>
                    </motion.button>
                  ) : (
                    <motion.span
                      key="slot3-idle"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-700 dark:text-amber-300 text-[10px] sm:text-[11px] font-semibold font-mono tabular-nums"
                    >
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>{formatTime12h(WORK_END_TIME)}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Live Clock & Shift Ring */}
        <div className="space-y-3.5 pt-3 border-t border-slate-200/70 dark:border-sky-400/15">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-500 dark:text-slate-300/80">
            <span>{formatKhmerFullDate(todayISO)}</span>
            {accountOwner && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-700 dark:text-sky-200 font-medium">
                  {accountOwner}
                </span>
              </>
            )}
          </div>

          {(() => {
            const todayHoliday = getHolidayByDate(todayISO);
            if (!todayHoliday) return null;
            return (
              <div
                className={`flex items-center gap-2 text-xs sm:text-sm font-medium ${
                  todayHoliday.isOfficialHoliday
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                <Landmark className="w-4 h-4 shrink-0" />
                <span>
                  {todayHoliday.isOfficialHoliday ? 'ថ្ងៃបុណ្យជាតិ៖' : 'ពិធីប្រពៃណី៖'}{' '}
                  {todayHoliday.khmerName}
                </span>
              </div>
            );
          })()}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <div
                className="font-mono tabular-nums flex items-baseline gap-2 text-slate-900 dark:text-white"
                aria-live="off"
              >
                <span className="text-[32px] sm:text-4xl font-semibold tracking-tight leading-none">
                  {liveClock.time}
                </span>
                <span className="text-sm sm:text-lg font-semibold text-slate-500 dark:text-sky-300/80">
                  {liveClock.period}
                </span>
              </div>

              {/* Shift Progress Ring */}
              <div
                className="relative w-[60px] h-[60px] flex items-center justify-center shrink-0"
                title={`វឌ្ឍនភាពវេនធ្វើការ ${minutesToDurationKhmer(STANDARD_SHIFT_MINUTES)} (${formatTime12h(WORK_START_TIME)} - ${formatTime12h(WORK_END_TIME)})`}
              >
                <svg
                  width={RING_SIZE}
                  height={RING_SIZE}
                  viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                  className="-rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={RING_STROKE}
                    className="text-slate-200 dark:text-sky-950"
                  />
                  <motion.circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={RING_STROKE}
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className={ringStrokeClass}
                  />
                </svg>
                <span className="absolute text-[11px] font-mono tabular-nums font-semibold text-slate-700 dark:text-sky-100">
                  {isLeave ? 'សម្រាក' : `${shiftPercent}%`}
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={statusTransitionKey}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                {isLeave && todayRecord ? (
                  <div className="flex items-center gap-2 text-sm text-rose-700 dark:text-rose-300">
                    <CalendarOff className="w-4 h-4 shrink-0" />
                    <span>
                      ថ្ងៃនេះបានកត់ត្រា៖{' '}
                      <strong className="font-semibold">
                        {todayRecord.leaveCategory
                          ? LEAVE_CATEGORY_LABELS[todayRecord.leaveCategory]
                          : 'សុំច្បាប់ / ឈប់សម្រាក'}
                      </strong>
                    </span>
                  </div>
                ) : !hasCheckedIn ? (
                  renderPreCheckInGuidance()
                ) : !hasAfternoonCheckIn && !hasCheckedOut ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        arrival.status === 'late'
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {arrival.status === 'late' ? (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        ចូលព្រឹក{' '}
                        <span className="font-mono tabular-nums">
                          {formatTime12h(todayRecord?.checkIn)}
                        </span>{' '}
                        · {arrival.label}
                      </span>
                    </span>
                    {liveElapsedMinutes !== null && (
                      <span className="text-slate-500 dark:text-slate-300 font-mono tabular-nums">
                        · កំពុងធ្វើការ {minutesToDurationKhmer(liveElapsedMinutes)}
                      </span>
                    )}
                    {isCurrentlyLunchBreak && (
                      <span className="text-blue-600 dark:text-sky-300 font-medium">
                        · សម្រាកថ្ងៃត្រង់ ({formatTime12h(LUNCH_START_TIME)} –{' '}
                        {formatTime12h(LUNCH_END_TIME)})
                      </span>
                    )}
                  </div>
                ) : !hasCheckedOut ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        afternoonArrival.status === 'late'
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {afternoonArrival.status === 'late' ? (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        ចូលរសៀល{' '}
                        <span className="font-mono tabular-nums">
                          {formatTime12h(todayRecord?.breakIn)}
                        </span>{' '}
                        · {afternoonArrival.label}
                      </span>
                    </span>
                    {liveElapsedMinutes !== null && (
                      <span className="text-slate-500 dark:text-slate-300 font-mono tabular-nums">
                        · សរុបបច្ចុប្បន្ន {minutesToDurationKhmer(liveElapsedMinutes)}
                      </span>
                    )}
                    {liveOvertimeMinutes > 0 && (
                      <span className="text-indigo-700 dark:text-indigo-300 font-medium font-mono tabular-nums">
                        · OT +{minutesToDurationKhmer(liveOvertimeMinutes)}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        បានបញ្ចប់ការងារ · សរុប{' '}
                        <span className="font-mono tabular-nums">
                          {workedMinutes !== null ? minutesToDurationKhmer(workedMinutes) : '-'}
                        </span>
                      </span>
                    </span>
                    <span
                      className={`font-medium ${
                        arrival.status === 'late'
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      · ព្រឹក៖ {arrival.label}
                    </span>
                    {hasAfternoonCheckIn && (
                      <span
                        className={`font-medium ${
                          afternoonArrival.status === 'late'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        · {afternoonArrival.label}
                      </span>
                    )}
                    {departure.status !== 'ontime' && departure.status !== 'none' && (
                      <span
                        className={`font-medium ${
                          departure.status === 'overtime'
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        · {departure.label}
                      </span>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Inline Note Field */}
        <AnimatePresence initial={false}>
          {Boolean(todayRecord) && (
            <motion.div
              key="today-note-reveal"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-1.5"
            >
              <label
                htmlFor="today-inline-note"
                className="block text-xs font-medium text-slate-600 dark:text-sky-200/80"
              >
                កំណត់ចំណាំថ្ងៃនេះ (Note)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="today-inline-note"
                  type="text"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && todayRecord && hasUnsavedNote) {
                      e.preventDefault();
                      onSaveTodayNote(draftNote);
                    }
                  }}
                  placeholder="បន្ថែមចំណាំតាមក្រោយ (ឧ. ស្ទះផ្លូវ, ប្រជុំក្រៅការិយាល័យ...)"
                  className="flex-1 min-w-0 px-3.5 py-2.5 min-h-[44px] text-sm cosmic-subcard rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none focus:border-sky-400 transition-colors"
                />
                <AnimatePresence>
                  {hasUnsavedNote && (
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => onSaveTodayNote(draftNote)}
                      className="px-4 py-2.5 min-h-[44px] text-xs font-medium text-white cosmic-tile-active rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      រក្សាទុក
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-4 border-t border-slate-200/70 dark:border-sky-400/15">
          {!isLeave && !hasCheckedIn && (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={() => {
                setDraftNote('');
                onCheckInNow();
              }}
              className="relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm sm:text-base font-medium text-white cosmic-tile-active rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-cta-sheen"
              />
              <LogIn className="w-4 h-4 shrink-0 relative z-10" />
              <span className="relative z-10">ចូលធ្វើការព្រឹក (Check In)</span>
              <kbd className="hidden md:inline-flex relative z-10 ml-1 px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-white/15 text-white/90 rounded">
                C
              </kbd>
            </motion.button>
          )}

          {!isLeave && hasCheckedIn && !hasAfternoonCheckIn && !hasCheckedOut && (
            <>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.14 }}
                onClick={onAfternoonCheckInNow}
                className="relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm sm:text-base font-medium text-white cosmic-tile-active rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-cta-sheen"
                />
                <LogIn className="w-4 h-4 shrink-0 relative z-10" />
                <span className="relative z-10">
                  ចូលធ្វើការវិញ ({formatTime12h(LUNCH_END_TIME)})
                </span>
                <kbd className="hidden md:inline-flex relative z-10 ml-1 px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-white/15 text-white/90 rounded">
                  C
                </kbd>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.14 }}
                onClick={() => onCheckOutNow(draftNote)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 dark:text-slate-100 cosmic-subcard hover:border-sky-400/45 rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <LogOut className="w-4 h-4 shrink-0 text-slate-500 dark:text-sky-300" />
                <span>ចេញពីធ្វើការតែម្តង</span>
              </motion.button>
            </>
          )}

          {!isLeave && hasCheckedIn && hasAfternoonCheckIn && !hasCheckedOut && (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={() => onCheckOutNow(draftNote)}
              className="relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm sm:text-base font-medium text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 shadow-[0_8px_24px_-6px_rgba(245,158,11,0.55)] rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-cta-sheen"
              />
              <LogOut className="w-4 h-4 shrink-0 relative z-10" />
              <span className="relative z-10">ចេញពីធ្វើការ (Check Out)</span>
              <kbd className="hidden md:inline-flex relative z-10 ml-1 px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-white/20 text-white rounded">
                C
              </kbd>
            </motion.button>
          )}

          {(isLeave || hasCheckedOut) && (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={onOpenEditToday}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] text-sm font-medium text-white cosmic-tile-active rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Pencil className="w-4 h-4 shrink-0" />
              <span>កែប្រែកំណត់ត្រាថ្ងៃនេះ</span>
            </motion.button>
          )}

          {!isLeave && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={onOpenLeaveModal}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 dark:text-slate-100 cosmic-subcard hover:border-sky-400/45 rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <CalendarOff className="w-4 h-4 shrink-0 text-slate-500 dark:text-sky-300" />
              <span>សុំច្បាប់ / ឈប់សម្រាក</span>
            </motion.button>
          )}

          {hasCheckedIn && !hasCheckedOut && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={onOpenEditToday}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-600 dark:text-sky-200 cosmic-subcard hover:border-sky-400/45 rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Pencil className="w-4 h-4 shrink-0" />
              <span>កែម៉ោង</span>
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Right: Today Breakdown Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 310, damping: 28, delay: 0.09 }}
        className={`${
          compactSplit ? 'lg:col-span-5 xl:col-span-1' : 'lg:col-span-5'
        } cosmic-glass rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-colors duration-200`}
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200/70 dark:border-sky-400/15">
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
            លទ្ធផលវត្តមានថ្ងៃនេះ
          </h2>
          {todayRecord && (
            <button
              type="button"
              onClick={onOpenEditToday}
              className="text-xs font-medium text-blue-600 dark:text-sky-300 hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
            >
              កែប្រែ
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-200/70 dark:divide-sky-400/15 text-sm my-auto">
          <div className="py-3 flex items-center justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-300/80">
              ម៉ោងចូល (ស្តង់ដារ {formatTime12h(WORK_START_TIME)})
            </span>
            <div className="text-right">
              {isLeave ? (
                <span className="text-slate-400 dark:text-slate-500">—</span>
              ) : (
                <motion.div
                  key={`in-${todayRecord?.checkIn ?? 'none'}`}
                  initial={{ opacity: 0.5, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-end"
                >
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {formatTime12h(todayRecord?.checkIn)}
                  </span>
                  {todayRecord?.checkIn ? (
                    <span
                      className={`text-xs font-medium ${
                        arrival.status === 'late'
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {arrival.label}
                    </span>
                  ) : (
                    <span
                      className={`text-xs ${
                        liveArrivalPreview.status === 'late'
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      បើចូលឥឡូវ៖ {liveArrivalPreview.label}
                    </span>
                  )}
                </motion.div>
              )}
            </div>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-300/80">
              ម៉ោងចេញ (ស្តង់ដារ {formatTime12h(WORK_END_TIME)})
            </span>
            <div className="text-right">
              {isLeave ? (
                <span className="text-slate-400 dark:text-slate-500">—</span>
              ) : (
                <motion.div
                  key={`out-${todayRecord?.checkOut ?? 'none'}`}
                  initial={{ opacity: 0.5, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-end"
                >
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {formatTime12h(todayRecord?.checkOut)}
                  </span>
                  {todayRecord?.checkOut && (
                    <span
                      className={`text-xs font-medium ${
                        departure.status === 'overtime'
                          ? 'text-indigo-700 dark:text-indigo-300'
                          : departure.status === 'early'
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {departure.label}
                    </span>
                  )}
                </motion.div>
              )}
            </div>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-300/80">
              ចូលវិញរសៀល (ស្តង់ដារ {formatTime12h(LUNCH_END_TIME)})
            </span>
            <div className="text-right">
              {isLeave ? (
                <span className="text-slate-400 dark:text-slate-500">—</span>
              ) : hasAfternoonCheckIn ? (
                <motion.div
                  key={`break-${todayRecord?.breakIn}`}
                  initial={{ opacity: 0.5, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-end"
                >
                  <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {formatTime12h(todayRecord?.breakIn)}
                  </div>
                  <div
                    className={`text-xs font-medium ${
                      afternoonArrival.status === 'late'
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {afternoonArrival.label}
                  </div>
                </motion.div>
              ) : (
                <>
                  <div className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                    —
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {hasCheckedIn && !hasCheckedOut && currentMinutes >= LUNCH_START_MINUTES
                      ? `បើចូលវិញឥឡូវ៖ ${liveAfternoonPreview.label}`
                      : `ស្តង់ដារចូលវិញ ${formatTime12h(LUNCH_END_TIME)}`}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-300/80">ម៉ោងធ្វើការសរុប</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {isLeave
                ? '0 នាទី'
                : workedMinutes !== null
                ? minutesToDurationKhmer(workedMinutes)
                : hasCheckedIn && liveElapsedMinutes !== null
                ? `${minutesToDurationKhmer(liveElapsedMinutes)} (កំពុងធ្វើការ)`
                : '—'}
            </span>
          </div>

          <div className="pt-3 flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-300/80 shrink-0">
              ស្ថានភាព និងចំណាំ
            </span>
            <div className="text-right text-slate-700 dark:text-slate-200 max-w-[230px] truncate">
              {isLeave && todayRecord ? (
                <span className="text-rose-700 dark:text-rose-300 font-medium">
                  {todayRecord.leaveCategory
                    ? LEAVE_CATEGORY_LABELS[todayRecord.leaveCategory]
                    : 'ឈប់សម្រាក'}
                  {todayRecord.note ? ` · ${todayRecord.note}` : ''}
                </span>
              ) : todayRecord?.note ? (
                <span>{todayRecord.note}</span>
              ) : (
                <span className="text-slate-400 dark:text-slate-400 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{todayRecord ? 'គ្មានកំណត់ចំណាំ' : 'មិនទាន់មានកំណត់ត្រា'}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
