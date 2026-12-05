import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { Toast, useToastStore } from '@/core/components';
import type { HealthRecord, HealthRecordInput } from '@/features/records/model';
import { EditRecordScreen } from '@/features/records/screens/EditRecordScreen';
import { useRecordStore } from '@/features/records/store/useRecordStore';

const mockBack = jest.fn();
const mockSetOptions = jest.fn();
let mockRouteId = '42';

jest.mock('expo-router', () => ({
  router: {
    back: () => mockBack(),
    navigate: jest.fn(),
  },
  useLocalSearchParams: () => ({ id: mockRouteId }),
  useNavigation: () => ({ setOptions: mockSetOptions }),
}));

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
  const mockUpdateRecord = jest.fn<Promise<boolean>, [number, HealthRecordInput]>();
  const mockDeleteRecord = jest.fn<Promise<boolean>, [number]>();
  const mockUndoDelete = jest.fn<Promise<boolean>, []>();

  beforeEach(() => {
    jest.clearAllMocks();
    mockRouteId = '42';
    mockGetRecordById.mockResolvedValue(existingRecord);
    mockUpdateRecord.mockResolvedValue(true);
    mockDeleteRecord.mockResolvedValue(true);
    mockUndoDelete.mockResolvedValue(true);
    useToastStore.getState().hideToast();

    useRecordStore.setState({
      records: [existingRecord],
      isLoading: false,
      error: null,
      getRecordById: mockGetRecordById,
      updateRecord: mockUpdateRecord,
      deleteRecord: mockDeleteRecord,
      undoDelete: mockUndoDelete,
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

  it('updates record, shows toast, and navigates back', async () => {
    await render(
      <>
        <EditRecordScreen />
        <Toast />
      </>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Steps').props.value).toBe('9100');
    });

    await fireEvent.changeText(screen.getByLabelText('Steps'), '10200');
    await fireEvent.press(screen.getByLabelText('Update record'));

    await waitFor(() => {
      expect(mockUpdateRecord).toHaveBeenCalledWith(42, {
        date: '2026-12-04',
        steps: 10200,
        calories: 520,
        water: 2100,
      });
      expect(screen.getByText('Record updated')).toBeTruthy();
      expect(mockBack).toHaveBeenCalled();
    });
  }, 15000);

  it('deletes record on confirm, shows toast with Undo, and navigates back', async () => {
    await render(
      <>
        <EditRecordScreen />
        <Toast />
      </>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Steps').props.value).toBe('9100');
    });

    const lastOptions = mockSetOptions.mock.calls[mockSetOptions.mock.calls.length - 1][0] as {
      headerRight: () => React.ReactElement<{ onPress: () => void }>;
    };
    await act(async () => {
      lastOptions.headerRight().props.onPress();
    });

    await waitFor(() => {
      expect(screen.getByText('Delete the health record from 4 December 2026?')).toBeTruthy();
    });

    await fireEvent.press(screen.getByLabelText('Delete'));

    await waitFor(() => {
      expect(mockDeleteRecord).toHaveBeenCalledWith(42);
      expect(screen.getByText('Record deleted')).toBeTruthy();
      expect(screen.getByLabelText('Undo')).toBeTruthy();
      expect(mockBack).toHaveBeenCalled();
    });
  }, 15000);

  it('shows Record not found state with Go back button when record is missing', async () => {
    mockGetRecordById.mockResolvedValueOnce(null);

    await render(<EditRecordScreen />);

    await waitFor(() => {
      expect(screen.getByText('Record not found')).toBeTruthy();
      expect(screen.getByLabelText('Go back')).toBeTruthy();
    });

    await fireEvent.press(screen.getByLabelText('Go back'));
    expect(mockBack).toHaveBeenCalled();
  }, 15000);
});
