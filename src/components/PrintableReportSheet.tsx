import type { AttendanceRecord, MonthlySummary } from '../types/attendance';
import {
  calculateWorkedMinutes,
  evaluateAfternoonArrival,
  evaluateArrival,
  evaluateDeparture,
  formatKhmerFullDate,
  formatKhmerMonthYear,
  formatKhmerShortDate,
  formatKhmerWeekday,
  formatTime12h,
  getLocalDateISO,
  LEAVE_CATEGORY_LABELS,
  LUNCH_END_TIME,
  LUNCH_START_TIME,
  minutesToDurationKhmer,
  STANDARD_SHIFT_MINUTES,
  WORK_END_TIME,
  WORK_START_TIME,
} from '../utils/time';

interface PrintableReportSheetProps {
  records: AttendanceRecord[];
  selectedMonth: string;
  summary: MonthlySummary;
  ownerName?: string | null;
  ownerEmail?: string | null;
}

export function PrintableReportSheet({
  records,
  selectedMonth,
  summary,
  ownerName,
  ownerEmail,
}: PrintableReportSheetProps) {
  const monthRecords = records
    .filter((r) => r.date.startsWith(`${selectedMonth}-`))
    .sort((a, b) => a.date.localeCompare(b.date));

  const monthLabel = formatKhmerMonthYear(selectedMonth);
  const printedDate = formatKhmerFullDate(getLocalDateISO());

  return (
    <div className="hidden print:block bg-white text-slate-900 p-6 max-w-4xl mx-auto text-[12px] leading-relaxed">
      {/* Header */}
      <div className="border-b-2 border-slate-900 pb-4 mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-display font-bold text-slate-900">
            របាយការណ៍ផ្ទៀងផ្ទាត់វត្តមាន និងម៉ោងធ្វើការប្រចាំខែ
          </h1>
          <p className="text-sm font-medium text-slate-700 mt-0.5">
            {monthLabel}
          </p>
          <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">
            កាលវិភាគស្តង់ដារ៖ {formatTime12h(WORK_START_TIME)} –{' '}
            {formatTime12h(WORK_END_TIME)} · សម្រាក{' '}
            {formatTime12h(LUNCH_START_TIME)} – {formatTime12h(LUNCH_END_TIME)}
          </p>
        </div>

        <div className="text-right text-xs text-slate-700 space-y-0.5 shrink-0">
          {ownerName && (
            <div className="font-semibold text-sm text-slate-900">
              បុគ្គលិក៖ {ownerName}
            </div>
          )}
          {ownerEmail && <div className="text-slate-600">{ownerEmail}</div>}
          <div className="text-slate-500">បោះពុម្ពថ្ងៃ៖ {printedDate}</div>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        <div className="border border-slate-300 rounded-lg p-2.5">
          <div className="text-[11px] text-slate-600">ថ្ងៃធ្វើការសរុប</div>
          <div className="text-base font-mono tabular-nums font-bold text-slate-900">
            {summary.workDays} ថ្ងៃ
          </div>
          <div className="text-[11px] text-slate-600">
            មកលឿន / ទាន់ពេល {summary.onTimeOrEarlyDays} · ឈប់ {summary.leaveDays}
          </div>
        </div>

        <div className="border border-slate-300 rounded-lg p-2.5">
          <div className="text-[11px] text-slate-600">ម៉ោងធ្វើការសរុប</div>
          <div className="text-base font-mono tabular-nums font-bold text-slate-900">
            {minutesToDurationKhmer(summary.totalWorkedMinutes)}
          </div>
          <div className="text-[11px] text-slate-600">
            ស្តង់ដារ {minutesToDurationKhmer(STANDARD_SHIFT_MINUTES)}/ថ្ងៃ
          </div>
        </div>

        <div className="border border-slate-300 rounded-lg p-2.5">
          <div className="text-[11px] text-slate-600">មកយឺត ({summary.lateDays} ថ្ងៃ)</div>
          <div className="text-base font-mono tabular-nums font-bold text-slate-900">
            {minutesToDurationKhmer(summary.totalLateMinutes)}
          </div>
          <div className="text-[11px] text-slate-600">
            {summary.totalLateMinutes} នាទី (ព្រឹក + រសៀល)
          </div>
        </div>

        <div className="border border-slate-300 rounded-lg p-2.5">
          <div className="text-[11px] text-slate-600">ម៉ោងបន្ថែម OT ({summary.overtimeDays} ថ្ងៃ)</div>
          <div className="text-base font-mono tabular-nums font-bold text-slate-900">
            {minutesToDurationKhmer(summary.totalOvertimeMinutes)}
          </div>
          <div className="text-[11px] text-slate-600">
            {summary.totalOvertimeMinutes} នាទី (ក្រោយ {formatTime12h(WORK_END_TIME)})
          </div>
        </div>
      </div>


      {/* Detailed Daily Log Table */}
      <table className="w-full border-collapse border border-slate-300 text-[11px]">
        <thead>
          <tr className="bg-slate-100 text-slate-800">
            <th className="border border-slate-300 py-1.5 px-2 text-left">កាលបរិច្ឆេទ</th>
            <th className="border border-slate-300 py-1.5 px-2 text-left">ចូលព្រឹក</th>
            <th className="border border-slate-300 py-1.5 px-2 text-left">ចូលវិញរសៀល</th>
            <th className="border border-slate-300 py-1.5 px-2 text-left">ស្ថានភាពចូល</th>
            <th className="border border-slate-300 py-1.5 px-2 text-left">ម៉ោងចេញ</th>
            <th className="border border-slate-300 py-1.5 px-2 text-left">ស្ថានភាពចេញ / OT</th>
            <th className="border border-slate-300 py-1.5 px-2 text-right">ម៉ោងធ្វើការ</th>
            <th className="border border-slate-300 py-1.5 px-2 text-left">កំណត់ចំណាំ</th>
          </tr>
        </thead>
        <tbody>
          {monthRecords.length === 0 ? (
            <tr>
              <td
                colSpan={8}
                className="border border-slate-300 py-4 px-2 text-center text-slate-500"
              >
                មិនមានកំណត់ត្រាសម្រាប់{monthLabel}ទេ
              </td>
            </tr>
          ) : (
            monthRecords.map((row) => {
              const isLeave = row.type === 'leave';
              const arrival = evaluateArrival(row.checkIn);
              const afternoonArrival = evaluateAfternoonArrival(row.breakIn);
              const departure = evaluateDeparture(row.checkOut);
              const worked = calculateWorkedMinutes(
                row.checkIn,
                row.checkOut,
                row.breakIn
              );

              return (
                <tr key={row.date}>
                  <td className="border border-slate-300 py-1.5 px-2 whitespace-nowrap">
                    <span className="font-medium">
                      {formatKhmerShortDate(row.date)} ({formatKhmerWeekday(row.date)})
                    </span>
                    <div className="text-[10px] font-mono tabular-nums text-slate-500">
                      {row.date}
                    </div>
                  </td>
                  <td className="border border-slate-300 py-1.5 px-2 font-mono tabular-nums whitespace-nowrap">
                    {isLeave ? '—' : formatTime12h(row.checkIn)}
                  </td>
                  <td className="border border-slate-300 py-1.5 px-2 font-mono tabular-nums whitespace-nowrap">
                    {isLeave || !row.breakIn ? '—' : formatTime12h(row.breakIn)}
                  </td>
                  <td className="border border-slate-300 py-1.5 px-2">
                    {isLeave
                      ? row.leaveCategory
                        ? LEAVE_CATEGORY_LABELS[row.leaveCategory]
                        : 'ឈប់សម្រាក'
                      : row.breakIn
                      ? `${arrival.label} / ${afternoonArrival.label}`
                      : arrival.label}
                  </td>
                  <td className="border border-slate-300 py-1.5 px-2 font-mono tabular-nums whitespace-nowrap">
                    {isLeave ? '—' : formatTime12h(row.checkOut)}
                  </td>
                  <td className="border border-slate-300 py-1.5 px-2">
                    {isLeave ? '—' : departure.label}
                  </td>
                  <td className="border border-slate-300 py-1.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                    {isLeave
                      ? '0 នាទី'
                      : worked !== null
                      ? minutesToDurationKhmer(worked)
                      : '—'}
                  </td>
                  <td className="border border-slate-300 py-1.5 px-2">
                    {row.note || '—'}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Sign-off Footer */}
      <div className="grid grid-cols-2 gap-8 mt-8 pt-4 text-center text-xs text-slate-700">
        <div className="space-y-10">
          <div>ហត្ថលេខាបុគ្គលិក</div>
          <div className="border-t border-slate-400 w-44 mx-auto pt-1">
            {ownerName || '........................................'}
          </div>
        </div>
        <div className="space-y-10">
          <div>ការផ្ទៀងផ្ទាត់ដោយអ្នកគ្រប់គ្រង / គណនេយ្យ</div>
          <div className="border-t border-slate-400 w-44 mx-auto pt-1">
            ........................................
          </div>
        </div>
      </div>
    </div>
  );
}
