import { create } from 'zustand';

import { getPastDateString, getTodayDateString } from '@/core/utils/date';
import { recordRepository } from '@/features/records/data/recordRepository';
import type { DailyTotals, HealthRecord, HealthRecordInput } from '@/features/records/model';
import { filterRecordsByRange, type RecordFilterRange } from '@/features/records/utils/dateRange';

const UNDO_TIMEOUT_MS = 4000;

let undoTimer: ReturnType<typeof setTimeout> | null = null;

function clearUndoTimer() {
  if (undoTimer !== null) {
    clearTimeout(undoTimer);
    undoTimer = null;
  }
}

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'An unexpected error occurred';
}

function emptyTodayTotals(): DailyTotals {
  return {
    date: getTodayDateString(),
    steps: 0,
    calories: 0,
    water: 0,
  };
}

export interface RecordState {
  records: HealthRecord[];
  todayTotals: DailyTotals;
  isLoading: boolean;
  error: string | null;
  searchDate: string | null;
  filterRange: RecordFilterRange;
  lastDeleted: HealthRecord | null;
  loadRecords: () => Promise<void>;
  getRecordById: (id: number) => Promise<HealthRecord | null>;
  addRecord: (input: HealthRecordInput) => Promise<boolean>;
  updateRecord: (id: number, input: HealthRecordInput) => Promise<boolean>;
  deleteRecord: (id: number) => Promise<boolean>;
  undoDelete: () => Promise<boolean>;
  setSearchDate: (date: string | null) => void;
  clearSearch: () => void;
  setFilterRange: (range: RecordFilterRange) => void;
  refreshToday: () => Promise<void>;
}

async function fetchAllAndToday(): Promise<{
  records: HealthRecord[];
  todayTotals: DailyTotals;
}> {
  const [records, todayTotals] = await Promise.all([
    recordRepository.getAll(),
    recordRepository.getTotalsForDate(getTodayDateString()),
  ]);
  return { records, todayTotals };
}

export const useRecordStore = create<RecordState>((set, get) => ({
  records: [],
  todayTotals: emptyTodayTotals(),
  isLoading: false,
  error: null,
  searchDate: null,
  filterRange: 'all',
  lastDeleted: null,

  loadRecords: async () => {
    set({ isLoading: true, error: null });
    try {
      const { records, todayTotals } = await fetchAllAndToday();
      set({ records, todayTotals, isLoading: false });
    } catch (err: unknown) {
      set({ error: getErrorMessage(err), isLoading: false });
    }
  },

  getRecordById: async (id) => {
    const cached = get().records.find((r) => r.id === id);
    if (cached) {
      return cached;
    }
    try {
      return await recordRepository.getById(id);
    } catch (err: unknown) {
      set({ error: getErrorMessage(err) });
      return null;
    }
  },

  addRecord: async (input) => {
    set({ isLoading: true, error: null });
    try {
      await recordRepository.create(input);
      const { records, todayTotals } = await fetchAllAndToday();
      set({ records, todayTotals, isLoading: false });
      return true;
    } catch (err: unknown) {
      set({ error: getErrorMessage(err), isLoading: false });
      return false;
    }
  },

  updateRecord: async (id, input) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await recordRepository.update(id, input);
      if (!updated) {
        set({ error: 'Record not found', isLoading: false });
        return false;
      }
      const { records, todayTotals } = await fetchAllAndToday();
      set({ records, todayTotals, isLoading: false });
      return true;
    } catch (err: unknown) {
      set({ error: getErrorMessage(err), isLoading: false });
      return false;
    }
  },

  deleteRecord: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const existing =
        get().records.find((r) => r.id === id) ?? (await recordRepository.getById(id));
      const deleted = await recordRepository.delete(id);
      if (!deleted) {
        set({ error: 'Record not found', isLoading: false });
        return false;
      }

      // If a second delete happens before the undo window expires, only the most recent
      // deleted record is kept so a single-slot undo remains predictable.
      clearUndoTimer();
      if (existing) {
        undoTimer = setTimeout(() => {
          undoTimer = null;
          set({ lastDeleted: null });
        }, UNDO_TIMEOUT_MS);
      }

      const { records, todayTotals } = await fetchAllAndToday();
      set({
        records,
        todayTotals,
        lastDeleted: existing ?? null,
        isLoading: false,
      });
      return true;
    } catch (err: unknown) {
      set({ error: getErrorMessage(err), isLoading: false });
      return false;
    }
  },

  undoDelete: async () => {
    const { lastDeleted } = get();
    if (!lastDeleted) {
      return false;
    }

    clearUndoTimer();
    set({ isLoading: true, error: null, lastDeleted: null });
    try {
      await recordRepository.restore(lastDeleted);
      const { records, todayTotals } = await fetchAllAndToday();
      set({ records, todayTotals, isLoading: false });
      return true;
    } catch (err: unknown) {
      set({ error: getErrorMessage(err), isLoading: false });
      return false;
    }
  },

  setSearchDate: (date) => {
    set({ searchDate: date });
  },

  clearSearch: () => {
    set({ searchDate: null });
  },

  setFilterRange: (range) => {
    set({ filterRange: range });
  },

  refreshToday: async () => {
    set({ error: null });
    try {
      const todayTotals = await recordRepository.getTotalsForDate(getTodayDateString());
      set({ todayTotals });
    } catch (err: unknown) {
      set({ error: getErrorMessage(err) });
    }
  },
}));

export function selectFilteredRecords(
  state: Pick<RecordState, 'records' | 'searchDate' | 'filterRange'>,
): HealthRecord[] {
  if (state.searchDate) {
    return state.records.filter((record) => record.date === state.searchDate);
  }
  return filterRecordsByRange(state.records, state.filterRange);
}

export function selectLastNDaysTotals(
  records: readonly HealthRecord[],
  days: number,
): DailyTotals[] {
  const byDate = new Map<string, DailyTotals>();
  for (const record of records) {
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

  const result: DailyTotals[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = getPastDateString(offset);
    result.push(byDate.get(date) ?? { date, steps: 0, calories: 0, water: 0 });
  }
  return result;
}
