import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { getTodayDateString } from '@/core/utils/date';
import { DashboardScreen } from '@/features/dashboard/screens/DashboardScreen';
import { DEFAULT_GOALS, useGoalsStore } from '@/features/dashboard/store/useGoalsStore';
import { useRecordStore } from '@/features/records/store/useRecordStore';

const mockNavigate = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    navigate: (path: string) => mockNavigate(path),
  },
}));

jest.mock('react-native-gifted-charts', () => {
  /* eslint-disable @typescript-eslint/no-require-imports */
  const React = require('react');
  const { View } = require('react-native');
  /* eslint-enable @typescript-eslint/no-require-imports */
  return {
    BarChart: () => React.createElement(View, { testID: 'mock-water-chart' }),
  };
});

jest.mock('@/features/records/data/recordRepository', () => ({
  recordRepository: {
    create: jest.fn(),
    restore: jest.fn(),
    getAll: jest.fn(async () => []),
    getById: jest.fn(),
    getByDate: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getTotalsForDate: jest.fn(async () => ({
      date: '',
      steps: 0,
      calories: 0,
      water: 0,
    })),
    getLastNDays: jest.fn(),
  },
}));

describe('DashboardScreen', () => {
  const mockLoadRecords = jest.fn(async () => {});

  beforeEach(() => {
    jest.clearAllMocks();
    const today = getTodayDateString();
    useGoalsStore.setState({
      stepsGoal: DEFAULT_GOALS.steps,
      caloriesGoal: DEFAULT_GOALS.calories,
      waterGoal: DEFAULT_GOALS.water,
      _hasHydrated: false,
    });
    useRecordStore.setState({
      records: [{ id: 1, date: today, steps: 6500, calories: 380, water: 1750 }],
      todayTotals: { date: today, steps: 6500, calories: 380, water: 1750 },
      isLoading: false,
      error: null,
      loadRecords: mockLoadRecords,
    });
  });

  it('shows skeleton while goals are hydrating, then renders metric cards and navigates to Add', async () => {
    await render(<DashboardScreen />);

    expect(screen.getByLabelText('Loading dashboard')).toBeTruthy();
    expect(screen.queryByText('Steps')).toBeNull();

    await act(async () => {
      useGoalsStore.getState().setHasHydrated(true);
    });

    await waitFor(() => {
      expect(screen.getByText('Steps')).toBeTruthy();
      expect(screen.getByText('Calories')).toBeTruthy();
      expect(screen.getByText('Water')).toBeTruthy();
    });

    await fireEvent.press(screen.getByLabelText("Add today's record"));
    expect(mockNavigate).toHaveBeenCalledWith('/add');
  }, 15000);
});
