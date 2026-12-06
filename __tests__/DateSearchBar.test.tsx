import { fireEvent, render, screen } from '@testing-library/react-native';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { formatLocalDate } from '@/core/utils/date';
import { DateSearchBar } from '@/features/records/components/DateSearchBar';
import { DateSearchBar as WebDateSearchBar } from '@/features/records/components/DateSearchBar.web';
import { selectFilteredRecords } from '@/features/records/store/useRecordStore';

let mockEventType: 'set' | 'dismissed' = 'set';
let mockPickedDate = new Date(2026, 10, 30, 0, 15, 0); // 2026-11-30 00:15 local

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
    const trigger = () => {
      onChange(
        {
          type: mockEventType,
          nativeEvent: { timestamp: mockPickedDate.getTime(), utcOffset: 0 },
        },
        mockPickedDate,
      );
    };
    return React.createElement(
      Pressable,
      { onPress: trigger, accessibilityRole: 'button', accessibilityLabel: 'Trigger picker' },
      React.createElement(Text, null, 'Trigger picker'),
    );
  };
});

describe('DateSearchBar', () => {
  it('web variant: changing the date input calls onSelectDate with YYYY-MM-DD', async () => {
    const onSelectDate = jest.fn();
    const onClear = jest.fn();

    await render(
      <WebDateSearchBar searchDate={null} onSelectDate={onSelectDate} onClear={onClear} />,
    );

    const input = screen.getByLabelText('Search by date');
    await fireEvent(input, 'change', { target: { value: '2026-11-30' } });

    expect(onSelectDate).toHaveBeenCalledWith('2026-11-30');
    expect(onClear).not.toHaveBeenCalled();
  });

  it('native: a dismissed picker event does not change the search date', async () => {
    const onSelectDate = jest.fn();
    mockEventType = 'dismissed';

    await render(
      <DateSearchBar searchDate={null} onSelectDate={onSelectDate} onClear={jest.fn()} />,
    );

    await fireEvent.press(screen.getByLabelText('Search by date'));
    await fireEvent.press(screen.getByLabelText('Trigger picker'));

    expect(onSelectDate).not.toHaveBeenCalled();
  });

  it('stores and compares 2026-11-30 without a time-zone shift', async () => {
    const onSelectDate = jest.fn();
    mockEventType = 'set';
    mockPickedDate = new Date(2026, 10, 30, 0, 15, 0);

    await render(
      <DateSearchBar searchDate={null} onSelectDate={onSelectDate} onClear={jest.fn()} />,
    );

    await fireEvent.press(screen.getByLabelText('Search by date'));
    await fireEvent.press(screen.getByLabelText('Trigger picker'));

    expect(formatLocalDate(mockPickedDate)).toBe('2026-11-30');
    expect(onSelectDate).toHaveBeenCalledWith('2026-11-30');

    const filtered = selectFilteredRecords({
      records: [
        { id: 2, date: '2026-11-30', steps: 5000, calories: 300, water: 1500 },
        { id: 1, date: '2026-11-29', steps: 4000, calories: 250, water: 1200 },
      ],
      searchDate: '2026-11-30',
      filterRange: 'all',
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe(2);
  });
});
