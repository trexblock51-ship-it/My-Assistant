import type { AttendanceRecord } from '../types/attendance';
import {
  calculateWorkedMinutes,
  evaluateAfternoonArrival,
  evaluateArrival,
  evaluateDeparture,
  formatKhmerWeekday,
  formatTime12h,
  LEAVE_CATEGORY_LABELS,
  minutesToDurationKhmer,
} from './time';

const STORAGE_KEY = 'khmer_daily_attendance_v1';

export function loadAttendanceRecords(): AttendanceRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidRecord).sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
}

export function saveAttendanceRecords(records: AttendanceRecord[]): void {
  try {
    const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));
  } catch {
    // Ignore storage quota errors safely
  }
}

function isValidRecord(item: unknown): item is AttendanceRecord {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  if (typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return false;
  if (r.type !== 'work' && r.type !== 'leave') return false;
  return true;
}

function escapeCsvCell(value: string): string {
  const formulaSafe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportMonthToCsv(
  records: AttendanceRecord[],
  monthKey: string
): number {
  const monthRows = records
    .filter((r) => r.date.startsWith(`${monthKey}-`))
    .sort((a, b) => a.date.localeCompare(b.date));

  const headers = [
    'កាលបរិច្ឆេទ',
    'ថ្ងៃ',
    'ប្រភេទកំណត់ត្រា',
    'ម៉ោងចូលព្រឹក',
    'ស្ថានភាពចូលព្រឹក',
    'ម៉ោងចូលវិញរសៀល',
    'ស្ថានភាពចូលរសៀល',
    'នាទីមកយឺត (ព្រឹក+រសៀល)',
    'ម៉ោងចេញល្ងាច',
    'ស្ថានភាពចេញ / OT',
    'នាទី OT (ម៉ោងបន្ថែម)',
    'រយៈពេលធ្វើការសរុប',
    'កំណត់ចំណាំ',
  ];

  const lines: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const row of monthRows) {
    const weekday = formatKhmerWeekday(row.date);

    if (row.type === 'leave') {
      const catLabel = row.leaveCategory
        ? LEAVE_CATEGORY_LABELS[row.leaveCategory]
        : 'សុំច្បាប់ / ឈប់សម្រាក';
      lines.push(
        [
          row.date,
          weekday,
          catLabel,
          '-',
          'ឈប់សម្រាក',
          '-',
          '-',
          '0',
          '-',
          '-',
          '0',
          '0 នាទី',
          row.note || '',
        ]
          .map(escapeCsvCell)
          .join(',')
      );
      continue;
    }

    const arrival = evaluateArrival(row.checkIn);
    const afternoonArrival = evaluateAfternoonArrival(row.breakIn);
    const departure = evaluateDeparture(row.checkOut);
    const worked = calculateWorkedMinutes(row.checkIn, row.checkOut, row.breakIn);

    const lateMins = String(
      (arrival.status === 'late' ? arrival.diffMinutes : 0) +
        (afternoonArrival.status === 'late' ? afternoonArrival.diffMinutes : 0)
    );
    const overtimeMins =
      departure.status === 'overtime' ? String(departure.diffMinutes) : '0';

    lines.push(
      [
        row.date,
        weekday,
        'មកធ្វើការ',
        row.checkIn ? formatTime12h(row.checkIn) : '-',
        arrival.label,
        row.breakIn ? formatTime12h(row.breakIn) : '-',
        row.breakIn ? afternoonArrival.label : '-',
        lateMins,
        row.checkOut ? formatTime12h(row.checkOut) : '-',
        departure.label,
        overtimeMins,
        worked !== null ? minutesToDurationKhmer(worked) : '-',
        row.note || '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  // Add UTF-8 BOM so Microsoft Excel renders Khmer Unicode cleanly
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `attendance-${monthKey}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return monthRows.length;
}

export function exportBackupJson(records: AttendanceRecord[]): void {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    records,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `attendance-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseBackupJson(rawText: string): AttendanceRecord[] | null {
  try {
    const parsed = JSON.parse(rawText);
    const list = Array.isArray(parsed) ? parsed : parsed?.records;
    if (!Array.isArray(list)) return null;
    const valid = list.filter(isValidRecord);
    return valid.sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return null;
  }
}
