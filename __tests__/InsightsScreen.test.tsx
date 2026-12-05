import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { getPastDateString, getTodayDateString } from '@/core/utils/date';
import { DEFAULT_GOALS, useGoalsStore } from '@/features/dashboard/store/useGoalsStore';
import { InsightsScreen } from '@/features/insights/InsightsScreen';
import { useRecordStore } from '@/features/records/store/useRecordStore';

jest.mock('expo-router', () => ({
  router: {
    navigate: jest.fn(),
  },
}));

jest.mock('react-native-gifted-charts', () => {
  /* eslint-disable @typescript-eslint/no-require-imports */
  const React = require('react');
  const { View } = require('react-native');
  /* eslint-enable @typescript-eslint/no-require-imports */
  return {
    BarChart: () => React.createElement(View, { testID: 'mock-bar-chart' }),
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

describe('InsightsScreen', () => {
  const mockLoadRecords = jest.fn(async () => {});

  beforeEach(() => {
    jest.clearAllMocks();
    useGoalsStore.getState().resetGoals();
    useRecordStore.setState({
      records: [],
      todayTotals: { date: getTodayDateString(), steps: 0, calories: 0, water: 0 },
      isLoading: false,
      error: null,
      loadRecords: mockLoadRecords,
    });
  });

  it('shows empty state when there are no records', async () => {
    await render(<InsightsScreen />);

    expect(screen.getByText('No data yet')).toBeTruthy();
    expect(screen.getByText('Add a few records to see your trends.')).toBeTruthy();
    expect(screen.getByLabelText('Add a record')).toBeTruthy();
  });

  it('updates tiles when switching Week/Month and increments steps goal by 500 on +', async () => {
    const today = getTodayDateString();
    const twentyDaysAgo = getPastDateString(20);

    useRecordStore.setState({
      records: [
        { id: 2, date: today, steps: 6000, calories: 300, water: 1500 },
        { id: 1, date: twentyDaysAgo, steps: 14000, calories: 600, water: 2500 },
      ],
    });

    await render(<InsightsScreen />);

    // Week view: average over 1 day in 7d window = 6,000
    expect(screen.getByText('6,000')).toBeTruthy();
    expect(screen.getByText('Steps this week')).toBeTruthy();

    // Switch to Month view: average over 2 days in 30d window = 10,000
    await fireEvent.press(screen.getByLabelText('Month'));

    await waitFor(() => {
      expect(screen.getByText('10,000')).toBeTruthy();
      expect(screen.getByText('Steps this month')).toBeTruthy();
    });

    // Press + on steps goal -> increases from 10,000 to 10,500
    expect(useGoalsStore.getState().stepsGoal).toBe(DEFAULT_GOALS.steps);
    await fireEvent.press(screen.getByLabelText('Increase steps goal'));

    await waitFor(() => {
      expect(useGoalsStore.getState().stepsGoal).toBe(10500);
      expect(screen.getByText('10,500 steps')).toBeTruthy();
    });
  });

  it('disables + at max goals and - at min goals for steps, calories, and water', async () => {
    useGoalsStore.setState({
      stepsGoal: 50000,
      caloriesGoal: 5000,
      waterGoal: 8000,
    });

    await render(<InsightsScreen />);

    expect(screen.getByLabelText('Increase steps goal').props.accessibilityState.disabled).toBe(
      true,
    );
    expect(screen.getByLabelText('Increase calories goal').props.accessibilityState.disabled).toBe(
      true,
    );
    expect(screen.getByLabelText('Increase water goal').props.accessibilityState.disabled).toBe(
      true,
    );

    await act(async () => {
      useGoalsStore.setState({
        stepsGoal: 1000,
        caloriesGoal: 100,
        waterGoal: 500,
      });
    });

    expect(screen.getByLabelText('Decrease steps goal').props.accessibilityState.disabled).toBe(
      true,
    );
    expect(screen.getByLabelText('Decrease calories goal').props.accessibilityState.disabled).toBe(
      true,
    );
    expect(screen.getByLabelText('Decrease water goal').props.accessibilityState.disabled).toBe(
      true,
    );
  });
});
