import { getRangeStats } from '@/features/insights/stats';
import type { HealthRecord } from '@/features/records/model';

const GOALS = { stepsGoal: 10000, caloriesGoal: 600, waterGoal: 2500 };

describe('stats.getRangeStats', () => {
  it('returns empty defaults when there is no data', () => {
    const result = getRangeStats([], 'week', GOALS, '2026-12-05');
    expect(result.dailyTotals).toHaveLength(7);
    expect(result.averageSteps).toBe(0);
    expect(result.bestDay).toBeNull();
    expect(result.goalStreak).toBe(0);
    expect(result.hasData).toBe(false);
  });

  it('ignores empty days in averageSteps and sums multiple records for bestDay', () => {
    const records: HealthRecord[] = [
      { id: 1, date: '2026-12-05', steps: 4000, calories: 200, water: 1000 },
      { id: 2, date: '2026-12-05', steps: 7000, calories: 300, water: 1000 }, // 11,000 total
      { id: 3, date: '2026-12-03', steps: 9000, calories: 400, water: 1500 },
    ];

    const result = getRangeStats(records, 'week', GOALS, '2026-12-05');
    // Only 2 days have records: (11000 + 9000) / 2 = 10000
    expect(result.averageSteps).toBe(10000);
    expect(result.bestDay).toBe('2026-12-05');
    expect(result.hasData).toBe(true);
  });

  it('counts goalStreak when today has data and breaks when a day is below goal', () => {
    const records: HealthRecord[] = [
      { id: 4, date: '2026-12-05', steps: 10500, calories: 500, water: 2000 },
      { id: 3, date: '2026-12-04', steps: 11000, calories: 500, water: 2000 },
      { id: 2, date: '2026-12-03', steps: 8000, calories: 400, water: 1500 }, // below goal -> breaks
      { id: 1, date: '2026-12-02', steps: 12000, calories: 600, water: 2500 },
    ];

    const result = getRangeStats(records, 'week', GOALS, '2026-12-05');
    expect(result.goalStreak).toBe(2);
  });

  it('counts goalStreak ending yesterday when today has no data yet', () => {
    const records: HealthRecord[] = [
      { id: 2, date: '2026-12-04', steps: 10000, calories: 500, water: 2000 },
      { id: 1, date: '2026-12-03', steps: 12000, calories: 550, water: 2200 },
    ];

    const result = getRangeStats(records, 'week', GOALS, '2026-12-05');
    expect(result.goalStreak).toBe(2);
  });

  it('distinguishes week (7 days) vs month (30 days) windows', () => {
    const records: HealthRecord[] = [
      { id: 2, date: '2026-12-05', steps: 6000, calories: 300, water: 1500 },
      { id: 1, date: '2026-11-20', steps: 14000, calories: 600, water: 2500 }, // outside 7d, inside 30d
    ];

    const week = getRangeStats(records, 'week', GOALS, '2026-12-05');
    expect(week.dailyTotals).toHaveLength(7);
    expect(week.averageSteps).toBe(6000);
    expect(week.bestDay).toBe('2026-12-05');

    const month = getRangeStats(records, 'month', GOALS, '2026-12-05');
    expect(month.dailyTotals).toHaveLength(30);
    expect(month.averageSteps).toBe(10000);
    expect(month.bestDay).toBe('2026-11-20');
  });
});
