export type RecordType = 'work' | 'leave';

export type LeaveCategory = 'sick' | 'personal' | 'annual' | 'holiday' | 'other';

export interface AttendanceRecord {
  date: string; // YYYY-MM-DD (local date key)
  type: RecordType;
  checkIn: string | null; // HH:mm
  breakOut?: string | null; // HH:mm (optional before lunch break)
  breakIn?: string | null; // HH:mm (afternoon return check-in)
  checkOut: string | null; // HH:mm
  leaveCategory: LeaveCategory | null;
  note: string;
  updatedAt: string; // ISO string
}

export type ArrivalStatus = 'early' | 'ontime' | 'late' | 'none';
export type DepartureStatus = 'early' | 'ontime' | 'overtime' | 'none';

export interface ArrivalEvaluation {
  status: ArrivalStatus;
  diffMinutes: number;
  label: string;
}

export interface DepartureEvaluation {
  status: DepartureStatus;
  diffMinutes: number;
  label: string;
}

export type FilterStatus = 'all' | 'late' | 'overtime' | 'leave';

export type AppView =
  | 'today'
  | 'history'
  | 'calendar'
  | 'report'
  | 'community'
  | 'account';

export interface MonthlySummary {
  monthKey: string;
  workDays: number;
  completedDays: number;
  onTimeOrEarlyDays: number;
  lateDays: number;
  totalLateMinutes: number;
  overtimeDays: number;
  totalOvertimeMinutes: number;
  totalWorkedMinutes: number;
  leaveDays: number;
  leaveByCategory: Record<LeaveCategory, number>;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  text: string;
}
