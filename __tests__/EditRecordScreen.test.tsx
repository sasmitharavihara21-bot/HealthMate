import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import type { HealthRecord } from '@/features/records/model';
import { EditRecordScreen } from '@/features/records/screens/EditRecordScreen';
import { useRecordStore } from '@/features/records/store/useRecordStore';

const mockBack = jest.fn();
const mockSetOptions = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    back: () => mockBack(),
    navigate: jest.fn(),
  },
  useLocalSearchParams: () => ({ id: '42' }),
  useNavigation: () => ({ setOptions: mockSetOptions }),
}));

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

jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');

const existingRecord: HealthRecord = {
  id: 42,
  date: '2026-12-04',
  steps: 9100,
  calories: 520,
  water: 2100,
};

describe('EditRecordScreen', () => {
  const mockGetRecordById = jest.fn<Promise<HealthRecord | null>, [number]>();
  const mockDeleteRecord = jest.fn<Promise<boolean>, [number]>();

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetRecordById.mockResolvedValue(existingRecord);
    mockDeleteRecord.mockResolvedValue(true);

    useRecordStore.setState({
      records: [existingRecord],
      isLoading: false,
      error: null,
      getRecordById: mockGetRecordById,
      deleteRecord: mockDeleteRecord,
    });
  });

  it('pre-fills values and keeps the record when delete dialog is cancelled', async () => {
    await render(<EditRecordScreen />);

    await waitFor(() => {
      expect(screen.getByLabelText('Steps').props.value).toBe('9100');
      expect(screen.getByLabelText('Calories burned in kcal').props.value).toBe('520');
      expect(screen.getByLabelText('Water intake in ml').props.value).toBe('2100');
    });

    // Header delete button is registered via navigation.setOptions
    expect(mockSetOptions).toHaveBeenCalled();
    const lastOptions = mockSetOptions.mock.calls[mockSetOptions.mock.calls.length - 1][0] as {
      headerRight: () => React.ReactElement<{ onPress: () => void; accessibilityLabel: string }>;
    };

    const headerButton = lastOptions.headerRight();
    expect(headerButton.props.accessibilityLabel).toBe('Delete record');
    await act(async () => {
      headerButton.props.onPress();
    });

    await waitFor(() => {
      expect(screen.getByText('Delete the health record from 4 December 2026?')).toBeTruthy();
    });

    await fireEvent.press(screen.getByLabelText('Cancel'));

    await waitFor(() => {
      expect(mockDeleteRecord).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Steps').props.value).toBe('9100');
    });
  }, 15000);
});
