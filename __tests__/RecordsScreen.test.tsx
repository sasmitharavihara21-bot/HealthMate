import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { Toast, useToastStore } from '@/core/components';
import { getTodayDateString } from '@/core/utils/date';
import { recordRepository } from '@/features/records/data/recordRepository';
import type { HealthRecord } from '@/features/records/model';
import { RecordsScreen } from '@/features/records/screens/RecordsScreen';
import { useRecordStore } from '@/features/records/store/useRecordStore';

const mockPush = jest.fn();
const mockNavigate = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    push: (path: unknown) => mockPush(path),
    navigate: (path: unknown) => mockNavigate(path),
  },
}));

let mockNextPickedDate = new Date(2026, 7, 18);

jest.mock('@react-native-community/datetimepicker', () => {
  /* eslint-disable @typescript-eslint/no-require-imports */
  const React = require('react');
  const { Pressable, Text } = require('react-native');
  /* eslint-enable @typescript-eslint/no-require-imports */
  return function MockDateTimePicker({
    onChange,
  }: {
    onChange: (event: DateTimePickerEvent, date?: Date) => void;
  }) {
    const pick = () => {
      onChange(
        { type: 'set', nativeEvent: { timestamp: mockNextPickedDate.getTime(), utcOffset: 0 } },
        mockNextPickedDate,
      );
    };
    return React.createElement(
      Pressable,
      { onPress: pick, accessibilityRole: 'button', accessibilityLabel: 'Confirm date pick' },
      React.createElement(Text, null, 'Confirm date pick'),
    );
  };
});

jest.mock('@/features/records/data/recordRepository', () => ({
  recordRepository: {
    create: jest.fn(),
    restore: jest.fn(),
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

const initialRecords: HealthRecord[] = [
  { id: 10, date: '2026-08-18', steps: 9120, calories: 510, water: 2400 },
  { id: 9, date: '2026-08-17', steps: 6200, calories: 350, water: 1800 },
];

describe('RecordsScreen', () => {
  let dbRecords: HealthRecord[];

  beforeEach(() => {
    jest.clearAllMocks();
    dbRecords = [...initialRecords];

    mockedRepo.getAll.mockImplementation(async () =>
      [...dbRecords].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id),
    );
    mockedRepo.getTotalsForDate.mockResolvedValue({
      date: getTodayDateString(),
      steps: 0,
      calories: 0,
      water: 0,
    });
    mockedRepo.delete.mockImplementation(async (id: number) => {
      const idx = dbRecords.findIndex((r) => r.id === id);
      if (idx === -1) return false;
      dbRecords.splice(idx, 1);
      return true;
    });
    mockedRepo.restore.mockImplementation(async (record: HealthRecord) => {
      dbRecords.push(record);
      return record;
    });

    useRecordStore.setState({
      records: [],
      todayTotals: { date: getTodayDateString(), steps: 0, calories: 0, water: 0 },
      isLoading: false,
      error: null,
      searchDate: null,
      filterRange: 'all',
      lastDeleted: null,
    });
    useToastStore.getState().hideToast();
  });

  it('renders records newest first, filters by search date, handles empty date search, and clears search', async () => {
    await render(
      <>
        <RecordsScreen />
        <Toast />
      </>,
    );

    await waitFor(() => {
      expect(screen.getByText('Tue, 18 Aug 2026')).toBeTruthy();
      expect(screen.getByText('Mon, 17 Aug 2026')).toBeTruthy();
      expect(screen.getByText('2 records')).toBeTruthy();
    });

    // Search for a matching date (18 Aug 2026)
    mockNextPickedDate = new Date(2026, 7, 18);
    await fireEvent.press(screen.getByLabelText('Search by date'));
    await fireEvent.press(screen.getByLabelText('Confirm date pick'));

    await waitFor(() => {
      expect(screen.getByText('1 record')).toBeTruthy();
      expect(screen.getByText('Tue, 18 Aug 2026')).toBeTruthy();
      expect(screen.queryByText('Mon, 17 Aug 2026')).toBeNull();
    });

    // Search for a non-matching date (30 Aug 2026)
    mockNextPickedDate = new Date(2026, 7, 30);
    if (!screen.queryByLabelText('Confirm date pick')) {
      await fireEvent.press(screen.getByLabelText('Search by date'));
    }
    await fireEvent.press(screen.getByLabelText('Confirm date pick'));

    await waitFor(() => {
      expect(screen.getByText('No records for this date')).toBeTruthy();
      expect(screen.getByLabelText('Add record for this date')).toBeTruthy();
    });

    // Clear search restores the full list
    await fireEvent.press(screen.getByLabelText('Clear date search'));

    await waitFor(() => {
      expect(screen.getByText('2 records')).toBeTruthy();
      expect(screen.getByText('Tue, 18 Aug 2026')).toBeTruthy();
      expect(screen.getByText('Mon, 17 Aug 2026')).toBeTruthy();
    });
  }, 15000);

  it('keeps record on cancel, deletes on confirm, and restores original id on Undo', async () => {
    await render(
      <>
        <RecordsScreen />
        <Toast />
      </>,
    );

    await waitFor(() => {
      expect(screen.getByText('Tue, 18 Aug 2026')).toBeTruthy();
    });

    // Cancel delete keeps record
    await fireEvent.press(screen.getByLabelText('Delete record for 18 August 2026'));
    await waitFor(() => {
      expect(screen.getByText('Delete this record?')).toBeTruthy();
    });
    await fireEvent.press(screen.getByLabelText('Cancel'));
    expect(mockedRepo.delete).not.toHaveBeenCalled();

    // Confirm delete removes record and shows Toast with Undo
    await fireEvent.press(screen.getByLabelText('Delete record for 18 August 2026'));
    await waitFor(() => {
      expect(screen.getByText('Delete this record?')).toBeTruthy();
    });
    await fireEvent.press(screen.getByLabelText('Delete'));

    await waitFor(() => {
      expect(mockedRepo.delete).toHaveBeenCalledWith(10);
      expect(screen.queryByText('Tue, 18 Aug 2026')).toBeNull();
      expect(screen.getByText('Record deleted')).toBeTruthy();
    });

    // Undo restores the record with its ORIGINAL id (10)
    await fireEvent.press(screen.getByLabelText('Undo'));

    await waitFor(() => {
      expect(mockedRepo.restore).toHaveBeenCalledWith(initialRecords[0]);
      expect(screen.getByText('Tue, 18 Aug 2026')).toBeTruthy();
      expect(screen.getByText('2 records')).toBeTruthy();
    });
  }, 15000);

  it('allows undoing only the most recent delete when two deletes happen within 4 seconds', async () => {
    await render(
      <>
        <RecordsScreen />
        <Toast />
      </>,
    );

    await waitFor(() => {
      expect(screen.getByText('Tue, 18 Aug 2026')).toBeTruthy();
      expect(screen.getByText('Mon, 17 Aug 2026')).toBeTruthy();
    });

    // Delete first record (18 Aug, id: 10)
    await fireEvent.press(screen.getByLabelText('Delete record for 18 August 2026'));
    await waitFor(() => expect(screen.getByText('Delete this record?')).toBeTruthy());
    await fireEvent.press(screen.getByLabelText('Delete'));

    await waitFor(() => {
      expect(screen.queryByText('Tue, 18 Aug 2026')).toBeNull();
    });

    // Immediately delete second record (17 Aug, id: 9) within 4 seconds
    await fireEvent.press(screen.getByLabelText('Delete record for 17 August 2026'));
    await waitFor(() => expect(screen.getByText('Delete this record?')).toBeTruthy());
    await fireEvent.press(screen.getByLabelText('Delete'));

    await waitFor(() => {
      expect(screen.queryByText('Mon, 17 Aug 2026')).toBeNull();
      expect(screen.getByText('Record deleted')).toBeTruthy();
    });

    // Undo restores only the second (most recent) record (id: 9), not id: 10
    await fireEvent.press(screen.getByLabelText('Undo'));

    await waitFor(() => {
      expect(mockedRepo.restore).toHaveBeenCalledTimes(1);
      expect(mockedRepo.restore).toHaveBeenCalledWith(initialRecords[1]);
      expect(screen.getByText('Mon, 17 Aug 2026')).toBeTruthy();
      expect(screen.queryByText('Tue, 18 Aug 2026')).toBeNull();
    });
  }, 15000);
});
