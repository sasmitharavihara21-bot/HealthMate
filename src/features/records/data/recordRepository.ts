import { getDatabase } from '@/core/db/database';
import { getPastDateString, getTodayDateString } from '@/core/utils/date';
import type { DailyTotals, HealthRecord, HealthRecordInput } from '@/features/records/model';

export const recordRepository = {
  async create(input: HealthRecordInput): Promise<HealthRecord> {
    const db = await getDatabase();
    const result = await db.runAsync(
      'INSERT INTO health_records (date, steps, calories, water) VALUES (?, ?, ?, ?)',
      [input.date, input.steps, input.calories, input.water],
    );
    return {
      id: result.lastInsertRowId,
      ...input,
    };
  },

  async restore(record: HealthRecord): Promise<HealthRecord> {
    const db = await getDatabase();
    await db.runAsync(
      'INSERT INTO health_records (id, date, steps, calories, water) VALUES (?, ?, ?, ?, ?)',
      [record.id, record.date, record.steps, record.calories, record.water],
    );
    return record;
  },

  async getAll(): Promise<HealthRecord[]> {
    const db = await getDatabase();
    return db.getAllAsync<HealthRecord>(
      'SELECT id, date, steps, calories, water FROM health_records ORDER BY date DESC, id DESC',
    );
  },

  async getById(id: number): Promise<HealthRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<HealthRecord>(
      'SELECT id, date, steps, calories, water FROM health_records WHERE id = ?',
      [id],
    );
    return row ?? null;
  },

  async getByDate(date: string): Promise<HealthRecord[]> {
    const db = await getDatabase();
    return db.getAllAsync<HealthRecord>(
      'SELECT id, date, steps, calories, water FROM health_records WHERE date = ? ORDER BY id DESC',
      [date],
    );
  },

  async update(id: number, input: HealthRecordInput): Promise<HealthRecord | null> {
    const db = await getDatabase();
    const result = await db.runAsync(
      'UPDATE health_records SET date = ?, steps = ?, calories = ?, water = ? WHERE id = ?',
      [input.date, input.steps, input.calories, input.water, id],
    );
    if (result.changes === 0) {
      return null;
    }
    return { id, ...input };
  },

  async delete(id: number): Promise<boolean> {
    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM health_records WHERE id = ?', [id]);
    return result.changes > 0;
  },

  async getTotalsForDate(date: string): Promise<DailyTotals> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{
      steps: number;
      calories: number;
      water: number;
    }>(
      'SELECT COALESCE(SUM(steps), 0) AS steps, COALESCE(SUM(calories), 0) AS calories, COALESCE(SUM(water), 0) AS water FROM health_records WHERE date = ?',
      [date],
    );
    return {
      date,
      steps: row?.steps ?? 0,
      calories: row?.calories ?? 0,
      water: row?.water ?? 0,
    };
  },

  async getLastNDays(n: number): Promise<DailyTotals[]> {
    if (n <= 0) {
      return [];
    }
    const db = await getDatabase();
    const startDate = getPastDateString(n - 1);
    const endDate = getTodayDateString();
    const rows = await db.getAllAsync<DailyTotals>(
      `SELECT date,
              COALESCE(SUM(steps), 0) AS steps,
              COALESCE(SUM(calories), 0) AS calories,
              COALESCE(SUM(water), 0) AS water
       FROM health_records
       WHERE date >= ? AND date <= ?
       GROUP BY date
       ORDER BY date ASC`,
      [startDate, endDate],
    );

    const byDate = new Map(rows.map((row) => [row.date, row]));
    const result: DailyTotals[] = [];
    for (let offset = n - 1; offset >= 0; offset -= 1) {
      const date = getPastDateString(offset);
      result.push(byDate.get(date) ?? { date, steps: 0, calories: 0, water: 0 });
    }
    return result;
  },
};
