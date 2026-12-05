import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { Toast, useToastStore } from '@/core/components';
import { AddRecordScreen } from '@/features/records/screens/AddRecordScreen';
import { useRecordStore } from '@/features/records/store/useRecordStore';

const mockNavigate = jest.fn();
const mockBack = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    navigate: (path: string) => mockNavigate(path),
    back: () => mockBack(),
  },
  useLocalSearchParams: () => ({ date: '2026-08-18' }),
}));

jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');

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

describe('AddRecordScreen', () => {
  const mockAddRecord = jest.fn<Promise<boolean>, [unknown]>();

  beforeEach(() => {
    jest.clearAllMocks();
    useToastStore.getState().hideToast();
    useRecordStore.setState({
      isLoading: false,
      error: null,
      addRecord: mockAddRecord as never,
    });
  });

  it('pre-fills date param, saves record, shows toast, and navigates to Records', async () => {
    mockAddRecord.mockResolvedValueOnce(true);

    await render(
      <>
        <AddRecordScreen />
        <Toast />
      </>,
    );

    expect(screen.getByText('18 / 08 / 2026')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Steps'), '7500');
    await fireEvent.changeText(screen.getByLabelText('Calories burned in kcal'), '400');
    await fireEvent.changeText(screen.getByLabelText('Water intake in ml'), '2000');

    await fireEvent.press(screen.getByLabelText('Save record'));

    await waitFor(() => {
      expect(mockAddRecord).toHaveBeenCalledWith({
        date: '2026-08-18',
        steps: 7500,
        calories: 400,
        water: 2000,
      });
      expect(screen.getByText('Record saved')).toBeTruthy();
      expect(mockNavigate).toHaveBeenCalledWith('/records');
    });
  }, 15000);
});
