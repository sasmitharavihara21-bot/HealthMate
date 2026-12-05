import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { getTodayDateString } from '@/core/utils/date';
import { RecordForm } from '@/features/records/components/RecordForm';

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
    const selectFutureDate = () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      onChange(
        { type: 'set', nativeEvent: { timestamp: tomorrow.getTime(), utcOffset: 0 } },
        tomorrow,
      );
    };
    return React.createElement(
      Pressable,
      {
        onPress: selectFutureDate,
        accessibilityRole: 'button',
        accessibilityLabel: 'Pick future date',
      },
      React.createElement(Text, null, 'Pick future date'),
    );
  };
});

describe('RecordForm', () => {
  it('shows errors for steps = -5, empty calories, and a future date without calling onSubmit', async () => {
    const onSubmit = jest.fn();
    await render(<RecordForm mode="add" onSubmit={onSubmit} onCancel={jest.fn()} />);

    await fireEvent.press(screen.getByLabelText('Select date'));
    await fireEvent.press(screen.getByLabelText('Pick future date'));

    await fireEvent.changeText(screen.getByLabelText('Steps'), '-5');
    await fireEvent.changeText(screen.getByLabelText('Calories burned in kcal'), '');
    await fireEvent.changeText(screen.getByLabelText('Water intake in ml'), '500');

    await fireEvent.press(screen.getByLabelText('Save record'));

    await waitFor(() => {
      expect(screen.getByText('Date cannot be in the future')).toBeTruthy();
      expect(screen.getByText('Enter a whole number from 0 to 100,000')).toBeTruthy();
      expect(screen.getByText('Enter a whole number from 0 to 10,000')).toBeTruthy();
    });

    expect(onSubmit).not.toHaveBeenCalled();
  }, 15000);

  it('calls onSubmit with numeric values when valid and adds water chips (+250 then +500 = 750)', async () => {
    const onSubmit = jest.fn();
    await render(<RecordForm mode="add" onSubmit={onSubmit} onCancel={jest.fn()} />);

    await fireEvent.changeText(screen.getByLabelText('Steps'), '8200');
    await fireEvent.changeText(screen.getByLabelText('Calories burned in kcal'), '450');

    await fireEvent.press(screen.getByLabelText('Add 250 ml water'));
    await fireEvent.press(screen.getByLabelText('Add 500 ml water'));

    expect(screen.getByLabelText('Water intake in ml').props.value).toBe('750');

    await fireEvent.press(screen.getByLabelText('Save record'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        date: getTodayDateString(),
        steps: 8200,
        calories: 450,
        water: 750,
      });
    });
  }, 15000);
});
