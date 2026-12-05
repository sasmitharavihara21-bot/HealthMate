import type { HealthRecord } from '@/features/records/model';
import {
  filterRecordsByRange,
  getMonthRange,
  getWeekRange,
} from '@/features/records/utils/dateRange';

describe('dateRange utilities', () => {
  it('computes Monday-to-today range for a mid-week date', () => {
    // Wednesday, 2 Dec 2026 -> Monday is 30 Nov 2026
    const wednesday = new Date(2026, 11, 2);
    expect(getWeekRange(wednesday)).toEqual({
      start: '2026-11-30',
      end: '2026-12-02',
    });
  });

  it('computes Monday-to-Sunday range when referenceDate is a Sunday', () => {
    // Sunday, 6 Dec 2026 -> Monday is 30 Nov 2026
    const sunday = new Date(2026, 11, 6);
    expect(getWeekRange(sunday)).toEqual({
      start: '2026-11-30',
      end: '2026-12-06',
    });
  });

  it('computes 1st-to-today range for a month and handles the 1st of a month', () => {
    const first = new Date(2026, 11, 1);
    expect(getMonthRange(first)).toEqual({
      start: '2026-12-01',
      end: '2026-12-01',
    });

    const midMonth = new Date(2026, 11, 18);
    expect(getMonthRange(midMonth)).toEqual({
      start: '2026-12-01',
      end: '2026-12-18',
    });
  });

  it('filters records by all, week, and month', () => {
    const ref = new Date(2026, 11, 6); // Sunday, 6 Dec 2026
    const records: HealthRecord[] = [
      { id: 4, date: '2026-12-06', steps: 8000, calories: 400, water: 2000 },
      { id: 3, date: '2026-12-01', steps: 7000, calories: 350, water: 1800 },
      { id: 2, date: '2026-11-30', steps: 6000, calories: 300, water: 1500 },
      { id: 1, date: '2026-11-29', steps: 5000, calories: 250, water: 1200 },
    ];

    expect(filterRecordsByRange(records, 'all', ref)).toHaveLength(4);
    expect(filterRecordsByRange(records, 'week', ref).map((r) => r.id)).toEqual([4, 3, 2]);
    expect(filterRecordsByRange(records, 'month', ref).map((r) => r.id)).toEqual([4, 3]);
  });
});
