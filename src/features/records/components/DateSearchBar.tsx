import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontFamily, radius, spacing } from '@/core/theme';
import { formatLocalDate, formatShortMonthDate, parseLocalDate } from '@/core/utils/date';

export interface DateSearchBarProps {
  searchDate: string | null;
  onSelectDate: (date: string) => void;
  onClear: () => void;
}

export function DateSearchBar({ searchDate, onSelectDate, onClear }: DateSearchBarProps) {
  const [showPicker, setShowPicker] = useState(false);

  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS !== 'ios') {
      setShowPicker(false);
    }
    if (event.type === 'dismissed' || !selected) {
      return;
    }
    onSelectDate(formatLocalDate(selected));
  };

  const pickerValue = searchDate ? parseLocalDate(searchDate) : new Date();

  return (
    <View style={styles.container}>
      <View style={styles.fieldRow}>
        <Pressable
          onPress={() => setShowPicker((prev) => !prev)}
          accessibilityRole="button"
          accessibilityLabel="Search by date"
          style={styles.searchTrigger}
        >
          <Ionicons name="calendar-outline" size={20} color={colors.muted} style={styles.icon} />
          <Text style={[styles.text, !searchDate && styles.placeholder]}>
            {searchDate ? formatShortMonthDate(searchDate) : 'Search by date'}
          </Text>
        </Pressable>
        {searchDate ? (
          <Pressable
            onPress={onClear}
            accessibilityRole="button"
            accessibilityLabel="Clear date search"
            style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
          >
            <Ionicons name="close-circle" size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      {showPicker ? (
        <DateTimePicker
          value={pickerValue}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleChange}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  fieldRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingLeft: spacing.md,
  },
  searchTrigger: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing.sm,
  },
  text: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: colors.ink,
  },
  placeholder: {
    color: colors.muted,
  },
  clearButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.65,
  },
});
