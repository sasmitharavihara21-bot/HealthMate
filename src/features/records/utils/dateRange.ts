import { formatLocalDate } from '@/core/utils/date';
import type { HealthRecord } from '@/features/records/model';

export type RecordFilterRange = 'all' | 'week' | 'month';

export interface DateRange {
  start: string;
  end: string;
}

/**
 * Returns Monday-to-today inclusive range for the week containing `referenceDate`.
 */
export function getWeekRange(referenceDate: Date = new Date()): DateRange {
  const end = formatLocalDate(referenceDate);
  const mondayOffset = (referenceDate.getDay() + 6) % 7;
  const monday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - mondayOffset,
  );
  return {
    start: formatLocalDate(monday),
    end,
  };
}

/**
 * Returns 1st-of-month-to-today inclusive range for the month containing `referenceDate`.
 */
export function getMonthRange(referenceDate: Date = new Date()): DateRange {
  const end = formatLocalDate(referenceDate);
  const firstOfMonth = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);
  return {
    start: formatLocalDate(firstOfMonth),
    end,
  };
}

export function filterRecordsByRange(
  records: readonly HealthRecord[],
  range: RecordFilterRange,
  referenceDate: Date = new Date(),
): HealthRecord[] {
  if (range === 'all') {
    return [...records];
  }
  const { start, end } =
    range === 'week' ? getWeekRange(referenceDate) : getMonthRange(referenceDate);
  return records.filter((record) => record.date >= start && record.date <= end);
}
