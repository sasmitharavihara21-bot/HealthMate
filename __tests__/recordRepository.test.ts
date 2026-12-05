import { initDatabase } from '@/core/db/database';
import { getPastDateString, getTodayDateString } from '@/core/utils/date';
import { recordRepository } from '@/features/records/data/recordRepository';
import { healthRecordSchema, type HealthRecord } from '@/features/records/model';

type SqlParam = string | number;

const mockRows: HealthRecord[] = [];
let nextId = 1;

const mockDb = {
  execAsync: jest.fn(async (_sql: string) => {
    // Table creation is a no-op for the in-memory array
  }),

  runAsync: jest.fn(async (sql: string, params: SqlParam[] = []) => {
    const normalized = sql.trim().toUpperCase();
    if (normalized.startsWith('INSERT INTO HEALTH_RECORDS')) {
      const [date, steps, calories, water] = params as [string, number, number, number];
      const record: HealthRecord = { id: nextId++, date, steps, calories, water };
      mockRows.push(record);
      return { lastInsertRowId: record.id, changes: 1 };
    }
    if (normalized.startsWith('UPDATE HEALTH_RECORDS')) {
      const [date, steps, calories, water, id] = params as [string, number, number, number, number];
      const idx = mockRows.findIndex((r) => r.id === id);
      if (idx === -1) {
        return { lastInsertRowId: 0, changes: 0 };
      }
      mockRows[idx] = { id, date, steps, calories, water };
      return { lastInsertRowId: id, changes: 1 };
    }
    if (normalized.startsWith('DELETE FROM HEALTH_RECORDS')) {
      const [id] = params as [number];
      const idx = mockRows.findIndex((r) => r.id === id);
      if (idx === -1) {
        return { lastInsertRowId: 0, changes: 0 };
      }
      mockRows.splice(idx, 1);
      return { lastInsertRowId: 0, changes: 1 };
    }
    throw new Error(`Unsupported runAsync SQL in test mock: ${sql}`);
  }),

  getFirstAsync: jest.fn(async (sql: string, params: SqlParam[] = []) => {
    const normalized = sql.trim().toUpperCase();
    if (normalized.includes('COUNT(*)')) {
      return { count: mockRows.length };
    }
    if (normalized.includes('WHERE ID = ?')) {
      const [id] = params as [number];
      return mockRows.find((r) => r.id === id) ?? null;
    }
    if (normalized.includes('SUM(STEPS)')) {
      const [date] = params as [string];
      const matching = mockRows.filter((r) => r.date === date);
      return matching.reduce(
        (acc, r) => ({
          steps: acc.steps + r.steps,
          calories: acc.calories + r.calories,
          water: acc.water + r.water,
        }),
        { steps: 0, calories: 0, water: 0 },
      );
    }
    throw new Error(`Unsupported getFirstAsync SQL in test mock: ${sql}`);
  }),

  getAllAsync: jest.fn(async (sql: string, params: SqlParam[] = []) => {
    const normalized = sql.trim().toUpperCase();
    if (normalized.includes('GROUP BY DATE')) {
      const [startDate, endDate] = params as [string, string];
      const grouped = new Map<
        string,
        { date: string; steps: number; calories: number; water: number }
      >();
      for (const r of mockRows) {
        if (r.date >= startDate && r.date <= endDate) {
          const existing = grouped.get(r.date) ?? {
            date: r.date,
            steps: 0,
            calories: 0,
            water: 0,
          };
          existing.steps += r.steps;
          existing.calories += r.calories;
          existing.water += r.water;
          grouped.set(r.date, existing);
        }
      }
      return Array.from(grouped.values()).sort((a, b) => a.date.localeCompare(b.date));
    }
    if (normalized.includes('WHERE DATE = ?')) {
      const [date] = params as [string];
      return mockRows.filter((r) => r.date === date).sort((a, b) => b.id - a.id);
    }
    if (normalized.includes('FROM HEALTH_RECORDS ORDER BY DATE DESC, ID DESC')) {
      return [...mockRows].sort((a, b) => {
        if (a.date !== b.date) {
          return b.date.localeCompare(a.date);
        }
        return b.id - a.id;
      });
    }
    throw new Error(`Unsupported getAllAsync SQL in test mock: ${sql}`);
  }),
};

jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(async () => mockDb),
}));

describe('database & recordRepository', () => {
  beforeEach(() => {
    mockRows.length = 0;
    nextId = 1;
    jest.clearAllMocks();
  });

  it('seeds 10 dummy records on first initDatabase call and does not duplicate on second call', async () => {
    await initDatabase();
    await initDatabase();
    const all = await recordRepository.getAll();
    expect(all).toHaveLength(10);
    expect(all[0].date).toBe(getTodayDateString());
    expect(all[9].date).toBe(getPastDateString(9));
  });

  it('creates, reads, updates, and deletes a record', async () => {
    const today = getTodayDateString();
    const created = await recordRepository.create({
      date: today,
      steps: 5000,
      calories: 350,
      water: 1500,
    });

    expect(created.id).toBe(1);

    const fetched = await recordRepository.getById(created.id);
    expect(fetched).toEqual(created);

    const updated = await recordRepository.update(created.id, {
      date: today,
      steps: 7200,
      calories: 420,
      water: 2000,
    });
    expect(updated).toEqual({
      id: created.id,
      date: today,
      steps: 7200,
      calories: 420,
      water: 2000,
    });

    const missingUpdate = await recordRepository.update(999, {
      date: today,
      steps: 100,
      calories: 50,
      water: 200,
    });
    expect(missingUpdate).toBeNull();

    const deleted = await recordRepository.delete(created.id);
    expect(deleted).toBe(true);
    expect(await recordRepository.getById(created.id)).toBeNull();
    expect(await recordRepository.delete(created.id)).toBe(false);
  });

  it('returns getAll newest first and getByDate for a specific date', async () => {
    const yesterday = getPastDateString(1);
    const today = getTodayDateString();

    await recordRepository.create({ date: yesterday, steps: 3000, calories: 200, water: 1000 });
    await recordRepository.create({ date: today, steps: 4000, calories: 250, water: 1200 });
    await recordRepository.create({ date: today, steps: 2500, calories: 150, water: 800 });

    const all = await recordRepository.getAll();
    expect(all.map((r) => r.id)).toEqual([3, 2, 1]);

    const todayRecords = await recordRepository.getByDate(today);
    expect(todayRecords).toHaveLength(2);
    expect(todayRecords.map((r) => r.id)).toEqual([3, 2]);
  });

  it('sums multiple records for getTotalsForDate and fills missing days in getLastNDays', async () => {
    const today = getTodayDateString();
    const twoDaysAgo = getPastDateString(2);

    await recordRepository.create({ date: today, steps: 3000, calories: 200, water: 1000 });
    await recordRepository.create({ date: today, steps: 4500, calories: 300, water: 1500 });
    await recordRepository.create({ date: twoDaysAgo, steps: 6000, calories: 400, water: 2000 });

    const totals = await recordRepository.getTotalsForDate(today);
    expect(totals).toEqual({
      date: today,
      steps: 7500,
      calories: 500,
      water: 2500,
    });

    const emptyTotals = await recordRepository.getTotalsForDate(getPastDateString(5));
    expect(emptyTotals).toEqual({
      date: getPastDateString(5),
      steps: 0,
      calories: 0,
      water: 0,
    });

    const last3 = await recordRepository.getLastNDays(3);
    expect(last3).toEqual([
      { date: twoDaysAgo, steps: 6000, calories: 400, water: 2000 },
      { date: getPastDateString(1), steps: 0, calories: 0, water: 0 },
      { date: today, steps: 7500, calories: 500, water: 2500 },
    ]);
  });
});

describe('healthRecordSchema', () => {
  it('accepts valid record input', () => {
    const parsed = healthRecordSchema.safeParse({
      date: getTodayDateString(),
      steps: 8000,
      calories: 450,
      water: 2000,
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects future dates and invalid date formats', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');

    expect(
      healthRecordSchema.safeParse({
        date: `${yyyy}-${mm}-${dd}`,
        steps: 1000,
        calories: 100,
        water: 500,
      }).success,
    ).toBe(false);

    expect(
      healthRecordSchema.safeParse({
        date: '2026-02-30',
        steps: 1000,
        calories: 100,
        water: 500,
      }).success,
    ).toBe(false);
  });

  it('rejects out-of-range steps, calories, and water', () => {
    const today = getTodayDateString();
    expect(
      healthRecordSchema.safeParse({ date: today, steps: -1, calories: 100, water: 500 }).success,
    ).toBe(false);
    expect(
      healthRecordSchema.safeParse({ date: today, steps: 100001, calories: 100, water: 500 })
        .success,
    ).toBe(false);
    expect(
      healthRecordSchema.safeParse({ date: today, steps: 1000, calories: 10001, water: 500 })
        .success,
    ).toBe(false);
    expect(
      healthRecordSchema.safeParse({ date: today, steps: 1000, calories: 100, water: 10001 })
        .success,
    ).toBe(false);
  });
});
