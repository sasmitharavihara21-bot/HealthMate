import { getTodayDateString, shiftDateString } from '@/core/utils/date';
import type { DailyTotals, HealthRecord } from '@/features/records/model';

export type InsightsRange = 'week' | 'month';

export interface GoalsConfig {
  stepsGoal: number;
  caloriesGoal: number;
  waterGoal: number;
}

export interface RangeStats {
  dailyTotals: DailyTotals[];
  averageSteps: number;
  bestDay: string | null;
  goalStreak: number;
  hasData: boolean;
}

/**
 * Aggregates records by YYYY-MM-DD date, summing multiple entries on the same day.
 */
function aggregateByDate(records: readonly HealthRecord[]): {
  byDate: Map<string, DailyTotals>;
  datesWithRecords: Set<string>;
} {
  const byDate = new Map<string, DailyTotals>();
  const datesWithRecords = new Set<string>();

  for (const record of records) {
    datesWithRecords.add(record.date);
    const existing = byDate.get(record.date) ?? {
      date: record.date,
      steps: 0,
      calories: 0,
      water: 0,
    };
    existing.steps += record.steps;
    existing.calories += record.calories;
    existing.water += record.water;
    byDate.set(record.date, existing);
  }

  return { byDate, datesWithRecords };
}

/**
 * Computes consecutive days meeting `stepsGoal` ending on `today` (or yesterday if `today`
 * has no logged records yet). Stops at the first day missing data or below goal.
 */
function computeGoalStreak(
  byDate: Map<string, DailyTotals>,
  datesWithRecords: Set<string>,
  stepsGoal: number,
  today: string,
): number {
  const startDate = datesWithRecords.has(today) ? today : shiftDateString(today, -1);
  if (!datesWithRecords.has(startDate)) {
    return 0;
  }

  let streak = 0;
  let cursor = startDate;
  while (datesWithRecords.has(cursor)) {
    const totals = byDate.get(cursor);
    if (!totals || totals.steps < stepsGoal) {
      break;
    }
    streak += 1;
    cursor = shiftDateString(cursor, -1);
  }
  return streak;
}

/**
 * Computes summary statistics for `'week'` (7 days) or `'month'` (30 days) ending on `today`.
 * - `dailyTotals` includes zero-filled days for every day in the window.
 * - `averageSteps` averages only over days that have at least one record (0 if none).
 * - `bestDay` is the date with the highest steps in the window (`null` if no records exist).
 * - `goalStreak` counts consecutive goal-meeting days ending today (or yesterday if today is empty).
 */
export function getRangeStats(
  records: readonly HealthRecord[],
  range: InsightsRange,
  goals: GoalsConfig,
  today: string = getTodayDateString(),
): RangeStats {
  const dayCount = range === 'week' ? 7 : 30;
  const { byDate, datesWithRecords } = aggregateByDate(records);

  const dailyTotals: DailyTotals[] = [];
  const daysWithData: DailyTotals[] = [];

  for (let offset = -(dayCount - 1); offset <= 0; offset += 1) {
    const date = shiftDateString(today, offset);
    const totals = byDate.get(date) ?? { date, steps: 0, calories: 0, water: 0 };
    dailyTotals.push(totals);
    if (datesWithRecords.has(date)) {
      daysWithData.push(totals);
    }
  }

  const hasData = daysWithData.length > 0;
  if (!hasData) {
    return {
      dailyTotals,
      averageSteps: 0,
      bestDay: null,
      goalStreak: 0,
      hasData: false,
    };
  }

  const totalSteps = daysWithData.reduce((sum, day) => sum + day.steps, 0);
  const averageSteps = Math.round(totalSteps / daysWithData.length);

  let best = daysWithData[0];
  for (const day of daysWithData) {
    if (day.steps > best.steps) {
      best = day;
    }
  }

  const goalStreak = computeGoalStreak(byDate, datesWithRecords, goals.stepsGoal, today);

  return {
    dailyTotals,
    averageSteps,
    bestDay: best.date,
    goalStreak,
    hasData: true,
  };
}
