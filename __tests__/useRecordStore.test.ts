import { getTodayDateString } from '@/core/utils/date';
import { recordRepository } from '@/features/records/data/recordRepository';
import type { DailyTotals, HealthRecord } from '@/features/records/model';
import { selectFilteredRecords, useRecordStore } from '@/features/records/store/useRecordStore';

jest.mock('@/features/records/data/recordRepository', () => ({
  recordRepository: {
    create: jest.fn(),
    getAll: jest.fn(),
    getById: jest.fn(),
    getByDate: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getTotalsForDate: jest.fn(),
    getLastNDays: jest.fn(),
  },
}));

const mockedRepo = jest.mocked(recordRepository);

const sampleRecords: HealthRecord[] = [
  { id: 2, date: '2026-12-05', steps: 7000, calories: 400, water: 2000 },
  { id: 1, date: '2026-12-04', steps: 5000, calories: 300, water: 1500 },
];

const sampleTotals: DailyTotals = {
  date: getTodayDateString(),
  steps: 7000,
  calories: 400,
  water: 2000,
};

describe('useRecordStore', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    useRecordStore.setState({
      records: [],
      todayTotals: { date: getTodayDateString(), steps: 0, calories: 0, water: 0 },
      isLoading: false,
      error: null,
      searchDate: null,
      lastDeleted: null,
    });
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('loads records and todayTotals', async () => {
    mockedRepo.getAll.mockResolvedValueOnce(sampleRecords);
    mockedRepo.getTotalsForDate.mockResolvedValueOnce(sampleTotals);

    await useRecordStore.getState().loadRecords();

    const state = useRecordStore.getState();
    expect(state.records).toEqual(sampleRecords);
    expect(state.todayTotals).toEqual(sampleTotals);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('sets error when loadRecords fails without throwing', async () => {
    mockedRepo.getAll.mockRejectedValueOnce(new Error('DB read failed'));

    await useRecordStore.getState().loadRecords();

    const state = useRecordStore.getState();
    expect(state.error).toBe('DB read failed');
    expect(state.isLoading).toBe(false);
  });

  it('adds a record and refreshes records and todayTotals', async () => {
    const newInput = { date: '2026-12-05', steps: 3000, calories: 200, water: 1000 };
    mockedRepo.create.mockResolvedValueOnce({ id: 3, ...newInput });
    mockedRepo.getAll.mockResolvedValueOnce([{ id: 3, ...newInput }, ...sampleRecords]);
    mockedRepo.getTotalsForDate.mockResolvedValueOnce({
      date: getTodayDateString(),
      steps: 10000,
      calories: 600,
      water: 3000,
    });

    const ok = await useRecordStore.getState().addRecord(newInput);

    expect(ok).toBe(true);
    expect(mockedRepo.create).toHaveBeenCalledWith(newInput);
    expect(useRecordStore.getState().records).toHaveLength(3);
    expect(useRecordStore.getState().todayTotals.steps).toBe(10000);
  });

  it('updates a record and refreshes records and todayTotals', async () => {
    const updatedInput = { date: '2026-12-05', steps: 9000, calories: 500, water: 2500 };
    mockedRepo.update.mockResolvedValueOnce({ id: 2, ...updatedInput });
    mockedRepo.getAll.mockResolvedValueOnce([{ id: 2, ...updatedInput }, sampleRecords[1]]);
    mockedRepo.getTotalsForDate.mockResolvedValueOnce({
      date: getTodayDateString(),
      steps: 9000,
      calories: 500,
      water: 2500,
    });

    const ok = await useRecordStore.getState().updateRecord(2, updatedInput);

    expect(ok).toBe(true);
    expect(mockedRepo.update).toHaveBeenCalledWith(2, updatedInput);
    expect(useRecordStore.getState().todayTotals.steps).toBe(9000);
  });

  it('deletes a record and allows undo within 5 seconds', async () => {
    useRecordStore.setState({ records: sampleRecords });
    mockedRepo.delete.mockResolvedValueOnce(true);
    mockedRepo.getAll.mockResolvedValueOnce([sampleRecords[1]]);
    mockedRepo.getTotalsForDate.mockResolvedValueOnce({
      date: getTodayDateString(),
      steps: 0,
      calories: 0,
      water: 0,
    });

    const deleted = await useRecordStore.getState().deleteRecord(2);
    expect(deleted).toBe(true);
    expect(useRecordStore.getState().lastDeleted).toEqual(sampleRecords[0]);

    mockedRepo.create.mockResolvedValueOnce({
      id: 4,
      date: sampleRecords[0].date,
      steps: sampleRecords[0].steps,
      calories: sampleRecords[0].calories,
      water: sampleRecords[0].water,
    });
    mockedRepo.getAll.mockResolvedValueOnce(sampleRecords);
    mockedRepo.getTotalsForDate.mockResolvedValueOnce(sampleTotals);

    const undone = await useRecordStore.getState().undoDelete();
    expect(undone).toBe(true);
    expect(mockedRepo.create).toHaveBeenCalledWith({
      date: sampleRecords[0].date,
      steps: sampleRecords[0].steps,
      calories: sampleRecords[0].calories,
      water: sampleRecords[0].water,
    });
    expect(useRecordStore.getState().lastDeleted).toBeNull();
  });

  it('expires undo state after 5 seconds', async () => {
    useRecordStore.setState({ records: sampleRecords });
    mockedRepo.delete.mockResolvedValueOnce(true);
    mockedRepo.getAll.mockResolvedValueOnce([sampleRecords[1]]);
    mockedRepo.getTotalsForDate.mockResolvedValueOnce({
      date: getTodayDateString(),
      steps: 0,
      calories: 0,
      water: 0,
    });

    await useRecordStore.getState().deleteRecord(2);
    expect(useRecordStore.getState().lastDeleted).toEqual(sampleRecords[0]);

    jest.advanceTimersByTime(5000);
    expect(useRecordStore.getState().lastDeleted).toBeNull();

    const undoneAfterExpiry = await useRecordStore.getState().undoDelete();
    expect(undoneAfterExpiry).toBe(false);
  });

  it('filters records by searchDate and clears search', () => {
    useRecordStore.setState({ records: sampleRecords });

    expect(selectFilteredRecords(useRecordStore.getState())).toHaveLength(2);

    useRecordStore.getState().setSearchDate('2026-12-04');
    const filtered = selectFilteredRecords(useRecordStore.getState());
    expect(filtered).toEqual([sampleRecords[1]]);

    useRecordStore.getState().clearSearch();
    expect(selectFilteredRecords(useRecordStore.getState())).toHaveLength(2);
  });

  it('refreshes today totals independently', async () => {
    mockedRepo.getTotalsForDate.mockResolvedValueOnce(sampleTotals);

    await useRecordStore.getState().refreshToday();

    expect(useRecordStore.getState().todayTotals).toEqual(sampleTotals);
    expect(useRecordStore.getState().error).toBeNull();
  });
});
