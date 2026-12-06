import { Ionicons } from '@expo/vector-icons';
import type { ChangeEvent, CSSProperties } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fontFamily, radius, spacing } from '@/core/theme';

export interface DateSearchBarProps {
  searchDate: string | null;
  onSelectDate: (date: string) => void;
  onClear: () => void;
}

export function DateSearchBar({ searchDate, onSelectDate, onClear }: DateSearchBarProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (value) {
      onSelectDate(value);
    } else {
      onClear();
    }
  };

  const inputStyle: CSSProperties = {
    flex: 1,
    minHeight: 42,
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: searchDate ? colors.ink : colors.muted,
    paddingRight: spacing.sm,
    cursor: 'pointer',
  };

  return (
    <View style={styles.container}>
      <View style={styles.fieldRow}>
        <Ionicons name="calendar-outline" size={20} color={colors.muted} style={styles.icon} />
        <input
          type="date"
          value={searchDate ?? ''}
          placeholder="Search by date"
          aria-label="Search by date"
          onChange={handleChange}
          style={inputStyle}
        />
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
  icon: {
    marginRight: spacing.sm,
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
