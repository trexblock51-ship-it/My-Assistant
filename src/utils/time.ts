import type {
  ArrivalEvaluation,
  AttendanceRecord,
  DepartureEvaluation,
  LeaveCategory,
  MonthlySummary,
} from '../types/attendance';

export const APP_VERSION = 'កំណែ 1.1.0';
export const WORK_START_TIME = '08:00';
export const WORK_END_TIME = '17:00';
export const LUNCH_START_TIME = '12:00';
export const LUNCH_END_TIME = '13:00';
export const WORK_START_MINUTES = 8 * 60; // 480
export const WORK_END_MINUTES = 17 * 60; // 1020
export const LUNCH_START_MINUTES = 12 * 60; // 720
export const LUNCH_END_MINUTES = 13 * 60; // 780
export const STANDARD_SHIFT_MINUTES = 8 * 60; // 480

export const KHMER_WEEKDAYS = [
  'អាទិត្យ',
  'ចន្ទ',
  'អង្គារ',
  'ពុធ',
  'ព្រហស្បតិ៍',
  'សុក្រ',
  'សៅរ៍',
] as const;

export const KHMER_MONTHS = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
] as const;

export const LEAVE_CATEGORY_LABELS: Record<LeaveCategory, string> = {
  sick: 'ច្បាប់ឈឺ',
  personal: 'ច្បាប់ផ្ទាល់ខ្លួន',
  annual: 'ឈប់សម្រាកប្រចាំឆ្នាំ',
  holiday: 'ថ្ងៃបុណ្យជាតិ',
  other: 'អវត្តមានផ្សេងៗ',
};

export function padTwo(num: number): string {
  return String(num).padStart(2, '0');
}

export function getLocalDateISO(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = padTwo(date.getMonth() + 1);
  const d = padTwo(date.getDate());
  return `${y}-${m}-${d}`;
}

export function getLocalMonthKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = padTwo(date.getMonth() + 1);
  return `${y}-${m}`;
}

export function getTimeNowHHMM(date: Date = new Date()): string {
  return `${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`;
}

export function formatLiveClockParts(date: Date): {
  time: string;
  period: 'AM' | 'PM';
} {
  const rawHours = date.getHours();
  const period: 'AM' | 'PM' = rawHours >= 12 ? 'PM' : 'AM';
  const hours12 = rawHours % 12 || 12;
  return {
    time: `${padTwo(hours12)}:${padTwo(date.getMinutes())}:${padTwo(date.getSeconds())}`,
    period,
  };
}

export function formatLiveClock(date: Date): string {
  const { time, period } = formatLiveClockParts(date);
  return `${time} ${period}`;
}

export function formatTime12h(hhmm: string | null | undefined): string {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return '—';
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return hhmm;
  }
  const period = h >= 12 ? 'PM' : 'AM';
  const hours12 = h % 12 || 12;
  return `${padTwo(hours12)}:${padTwo(m)} ${period}`;
}

export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatKhmerFullDate(isoDate: string): string {
  const dt = parseLocalDate(isoDate);
  const weekday = KHMER_WEEKDAYS[dt.getDay()];
  const day = dt.getDate();
  const month = KHMER_MONTHS[dt.getMonth()];
  const year = dt.getFullYear();
  return `ថ្ងៃ${weekday} ទី ${day} ខែ${month} ឆ្នាំ ${year}`;
}

export function formatKhmerShortDate(isoDate: string): string {
  const [, m, d] = isoDate.split('-').map(Number);
  const month = KHMER_MONTHS[(m || 1) - 1];
  return `${padTwo(d || 1)} ${month}`;
}

export function formatKhmerWeekday(isoDate: string): string {
  const dt = parseLocalDate(isoDate);
  return `ថ្ងៃ${KHMER_WEEKDAYS[dt.getDay()]}`;
}

export function formatKhmerMonthYear(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const month = KHMER_MONTHS[(m || 1) - 1];
  return `ខែ${month} ឆ្នាំ ${y}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1 + delta, 1);
  return getLocalMonthKey(dt);
}

export function timeStringToMinutes(hhmm: string | null | undefined): number | null {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}


export function minutesToDurationKhmer(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  if (safe === 0) return '0 នាទី';
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins} នាទី`;
  if (mins === 0) return `${hours} ម៉ោង`;
  return `${hours} ម៉ោង ${mins} នាទី`;
}

function formatDurationWithTotalMinutes(diffMinutes: number): string {
  const base = minutesToDurationKhmer(diffMinutes);
  if (diffMinutes >= 60) {
    return `${base} (${diffMinutes} នាទី)`;
  }
  return base;
}

export function evaluateArrival(checkIn: string | null): ArrivalEvaluation {
  const inMin = timeStringToMinutes(checkIn);
  if (inMin === null) {
    return {
      status: 'none',
      diffMinutes: 0,
      label: 'មិនទាន់កត់ត្រា',
    };
  }

  if (inMin < WORK_START_MINUTES) {
    return {
      status: 'early',
      diffMinutes: 0,
      label: 'មកលឿន',
    };
  }
  if (inMin === WORK_START_MINUTES) {
    return {
      status: 'ontime',
      diffMinutes: 0,
      label: 'ទាន់ពេល',
    };
  }

  const diff = inMin - WORK_START_MINUTES;
  return {
    status: 'late',
    diffMinutes: diff,
    label: `មកយឺត ${formatDurationWithTotalMinutes(diff)}`,
  };
}

export function evaluateAfternoonArrival(
  breakIn: string | null | undefined
): ArrivalEvaluation {
  const inMin = timeStringToMinutes(breakIn);
  if (inMin === null) {
    return {
      status: 'none',
      diffMinutes: 0,
      label: 'មិនទាន់កត់ត្រា',
    };
  }

  if (inMin < LUNCH_END_MINUTES) {
    return {
      status: 'early',
      diffMinutes: 0,
      label: 'ចូលមុនម៉ោង',
    };
  }
  if (inMin === LUNCH_END_MINUTES) {
    return {
      status: 'ontime',
      diffMinutes: 0,
      label: 'ចូលរសៀលទាន់ពេល',
    };
  }

  const diff = inMin - LUNCH_END_MINUTES;
  return {
    status: 'late',
    diffMinutes: diff,
    label: `ចូលរសៀលយឺត ${formatDurationWithTotalMinutes(diff)}`,
  };
}

export function evaluateDeparture(checkOut: string | null): DepartureEvaluation {
  const outMin = timeStringToMinutes(checkOut);
  if (outMin === null) {
    return { status: 'none', diffMinutes: 0, label: 'មិនទាន់ចេញ' };
  }

  if (outMin < WORK_END_MINUTES) {
    const diff = WORK_END_MINUTES - outMin;
    return {
      status: 'early',
      diffMinutes: diff,
      label: `ចេញមុនម៉ោង ${formatDurationWithTotalMinutes(diff)}`,
    };
  }
  if (outMin === WORK_END_MINUTES) {
    return {
      status: 'ontime',
      diffMinutes: 0,
      label: 'ចេញទាន់ម៉ោង',
    };
  }
  const diff = outMin - WORK_END_MINUTES;
  return {
    status: 'overtime',
    diffMinutes: diff,
    label: `OT ${formatDurationWithTotalMinutes(diff)}`,
  };
}

export function calculateLunchOverlapMinutes(
  checkIn: string | null,
  checkOut: string | null
): number {
  const inMin = timeStringToMinutes(checkIn);
  const outMin = timeStringToMinutes(checkOut);
  if (inMin === null || outMin === null || outMin <= inMin) return 0;
  return Math.max(
    0,
    Math.min(outMin, LUNCH_END_MINUTES) - Math.max(inMin, LUNCH_START_MINUTES)
  );
}

export function calculateWorkedMinutes(
  checkIn: string | null,
  checkOut: string | null,
  breakIn?: string | null
): number | null {
  const inMin = timeStringToMinutes(checkIn);
  const outMin = timeStringToMinutes(checkOut);
  if (inMin === null || outMin === null) return null;
  if (outMin < inMin) return 0;

  const breakInMin = timeStringToMinutes(breakIn);

  if (breakInMin !== null) {
    const effectiveBreakOut = Math.max(
      inMin,
      Math.min(LUNCH_START_MINUTES, breakInMin, outMin)
    );
    const morningMinutes = Math.max(0, effectiveBreakOut - inMin);
    const afternoonMinutes = Math.max(0, outMin - breakInMin);
    return morningMinutes + afternoonMinutes;
  }

  const lunchDeduction = calculateLunchOverlapMinutes(checkIn, checkOut);
  return Math.max(0, outMin - inMin - lunchDeduction);
}

export function computeMonthlySummary(
  records: AttendanceRecord[],
  monthKey: string
): MonthlySummary {
  const monthRecords = records.filter((r) => r.date.startsWith(`${monthKey}-`));

  const leaveByCategory: Record<LeaveCategory, number> = {
    sick: 0,
    personal: 0,
    annual: 0,
    holiday: 0,
    other: 0,
  };

  let workDays = 0;
  let completedDays = 0;
  let onTimeOrEarlyDays = 0;
  let lateDays = 0;
  let totalLateMinutes = 0;
  let overtimeDays = 0;
  let totalOvertimeMinutes = 0;
  let totalWorkedMinutes = 0;
  let leaveDays = 0;

  for (const record of monthRecords) {
    if (record.type === 'leave') {
      leaveDays += 1;
      const cat = record.leaveCategory ?? 'other';
      leaveByCategory[cat] += 1;
      continue;
    }

    workDays += 1;
    const morningArrival = evaluateArrival(record.checkIn);
    const afternoonArrival = evaluateAfternoonArrival(record.breakIn);

    const morningLate = morningArrival.status === 'late';
    const afternoonLate = afternoonArrival.status === 'late';

    if (morningLate || afternoonLate) {
      lateDays += 1;
      totalLateMinutes +=
        (morningLate ? morningArrival.diffMinutes : 0) +
        (afternoonLate ? afternoonArrival.diffMinutes : 0);
    } else if (
      morningArrival.status === 'early' ||
      morningArrival.status === 'ontime'
    ) {
      onTimeOrEarlyDays += 1;
    }

    const departure = evaluateDeparture(record.checkOut);
    if (departure.status === 'overtime') {
      overtimeDays += 1;
      totalOvertimeMinutes += departure.diffMinutes;
    }

    const worked = calculateWorkedMinutes(
      record.checkIn,
      record.checkOut,
      record.breakIn
    );
    if (worked !== null) {
      completedDays += 1;
      totalWorkedMinutes += worked;
    }
  }

  return {
    monthKey,
    workDays,
    completedDays,
    onTimeOrEarlyDays,
    lateDays,
    totalLateMinutes,
    overtimeDays,
    totalOvertimeMinutes,
    totalWorkedMinutes,
    leaveDays,
    leaveByCategory,
  };
}

export function buildMonthlyProofSummaryText({
  records,
  monthKey,
  summary,
  ownerName,
}: {
  records: AttendanceRecord[];
  monthKey: string;
  summary: MonthlySummary;
  ownerName?: string | null;
}): string {
  const monthRecords = records
    .filter((r) => r.date.startsWith(`${monthKey}-`))
    .sort((a, b) => a.date.localeCompare(b.date));

  const lines: string[] = [
    `📋 របាយការណ៍ផ្ទៀងផ្ទាត់វត្តមាន — ${formatKhmerMonthYear(monthKey)}`,
  ];

  if (ownerName) {
    lines.push(`👤 បុគ្គលិក៖ ${ownerName}`);
  }

  lines.push(
    `🕒 ម៉ោងស្តង់ដារ៖ ${formatTime12h(WORK_START_TIME)} – ${formatTime12h(WORK_END_TIME)} (សម្រាក ${formatTime12h(LUNCH_START_TIME)} – ${formatTime12h(LUNCH_END_TIME)})`
  );
  lines.push('');
  lines.push(`• ថ្ងៃមកធ្វើការសរុប៖ ${summary.workDays} ថ្ងៃ`);
  lines.push(`• ថ្ងៃមកលឿន / ទាន់ពេល៖ ${summary.onTimeOrEarlyDays} ថ្ងៃ`);
  lines.push(
    `• មកយឺត៖ ${summary.lateDays} ថ្ងៃ (${minutesToDurationKhmer(summary.totalLateMinutes)}${summary.totalLateMinutes >= 60 ? ` · ${summary.totalLateMinutes} នាទី` : ''})`
  );
  lines.push(
    `• ម៉ោងបន្ថែម (OT)៖ ${summary.overtimeDays} ថ្ងៃ (${minutesToDurationKhmer(summary.totalOvertimeMinutes)}${summary.totalOvertimeMinutes >= 60 ? ` · ${summary.totalOvertimeMinutes} នាទី` : ''})`
  );
  lines.push(`• ម៉ោងធ្វើការសរុប៖ ${minutesToDurationKhmer(summary.totalWorkedMinutes)}`);
  if (summary.leaveDays > 0) {
    lines.push(`• ឈប់សម្រាក / សុំច្បាប់៖ ${summary.leaveDays} ថ្ងៃ`);
  }

  const notableRows = monthRecords.filter((row) => {
    if (row.type === 'leave') return true;
    const arr = evaluateArrival(row.checkIn);
    const afterArr = evaluateAfternoonArrival(row.breakIn);
    const dep = evaluateDeparture(row.checkOut);
    return (
      arr.status === 'late' ||
      afterArr.status === 'late' ||
      dep.status === 'overtime' ||
      dep.status === 'early' ||
      Boolean(row.note.trim())
    );
  });

  if (notableRows.length > 0) {
    lines.push('');
    lines.push('📝 ថ្ងៃសម្គាល់លម្អិត៖');
    for (const row of notableRows) {
      const dateStr = `${formatKhmerShortDate(row.date)} (${formatKhmerWeekday(row.date)})`;
      if (row.type === 'leave') {
        const leaveName = row.leaveCategory
          ? LEAVE_CATEGORY_LABELS[row.leaveCategory]
          : 'ឈប់សម្រាក';
        lines.push(
          `- ${dateStr}: ${leaveName}${row.note ? ` — ${row.note}` : ''}`
        );
        continue;
      }
      const arr = evaluateArrival(row.checkIn);
      const afterArr = evaluateAfternoonArrival(row.breakIn);
      const dep = evaluateDeparture(row.checkOut);
      const parts = [`ចូលព្រឹក ${formatTime12h(row.checkIn)}`];
      if (row.breakIn) {
        parts.push(`ចូលវិញរសៀល ${formatTime12h(row.breakIn)}`);
      }
      parts.push(row.checkOut ? `ចេញ ${formatTime12h(row.checkOut)}` : 'មិនទាន់ចេញ');
      if (arr.status === 'late') parts.push(`ព្រឹក៖ ${arr.label}`);
      if (afterArr.status === 'late') parts.push(afterArr.label);
      if (dep.status === 'overtime' || dep.status === 'early') parts.push(dep.label);
      if (row.note.trim()) parts.push(`ចំណាំ៖ ${row.note.trim()}`);
      lines.push(`- ${dateStr}: ${parts.join(' · ')}`);
    }
  }

  return lines.join('\n');
}
