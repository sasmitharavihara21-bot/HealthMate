import * as SQLite from 'expo-sqlite';

import { getPastDateString } from '@/core/utils/date';

const DATABASE_NAME = 'healthmate.db';

const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS health_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    steps INTEGER NOT NULL,
    calories INTEGER NOT NULL,
    water INTEGER NOT NULL
  );
`;

const SEED_OFFSETS: readonly {
  daysAgo: number;
  steps: number;
  calories: number;
  water: number;
}[] = [
  { daysAgo: 9, steps: 4200, calories: 280, water: 1400 },
  { daysAgo: 8, steps: 6850, calories: 410, water: 1850 },
  { daysAgo: 7, steps: 9100, calories: 520, water: 2200 },
  { daysAgo: 6, steps: 5400, calories: 330, water: 1600 },
  { daysAgo: 5, steps: 11200, calories: 640, water: 2700 },
  { daysAgo: 4, steps: 7600, calories: 450, water: 2100 },
  { daysAgo: 3, steps: 3900, calories: 240, water: 1300 },
  { daysAgo: 2, steps: 8450, calories: 490, water: 2400 },
  { daysAgo: 1, steps: 10300, calories: 590, water: 2600 },
  { daysAgo: 0, steps: 6500, calories: 380, water: 1750 },
];

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initPromise: Promise<void> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DATABASE_NAME);
  }
  return dbPromise;
}

export function initDatabase(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        const db = await getDatabase();
        await db.execAsync(CREATE_TABLE_SQL);

        const row = await db.getFirstAsync<{ count: number }>(
          'SELECT COUNT(*) AS count FROM health_records',
        );
        if ((row?.count ?? 0) === 0) {
          for (const entry of SEED_OFFSETS) {
            await db.runAsync(
              'INSERT INTO health_records (date, steps, calories, water) VALUES (?, ?, ?, ?)',
              [getPastDateString(entry.daysAgo), entry.steps, entry.calories, entry.water],
            );
          }
        }
      } catch (err) {
        initPromise = null;
        throw err;
      }
    })();
  }
  return initPromise;
}
