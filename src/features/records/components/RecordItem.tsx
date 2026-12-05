import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/core/components';
import { colors, fontFamily, spacing, typography } from '@/core/theme';
import { formatDisplayDateFromStr, formatWeekdayShortDate } from '@/core/utils/date';
import type { HealthRecord } from '@/features/records/model';

export interface RecordItemProps {
  record: HealthRecord;
  onEdit: (id: number) => void;
  onDelete: (record: HealthRecord) => void;
}

export const RecordItem = memo(function RecordItem({
  record,
  onEdit,
  onDelete,
}: RecordItemProps) {
  const fullDate = formatDisplayDateFromStr(record.date);

  return (
    <Card style={styles.card}>
        <View style={styles.body}>
          <View style={styles.topRow}>
            <Pressable
              onPress={() => onEdit(record.id)}
              accessibilityRole="button"
              accessibilityLabel={`Open record for ${fullDate}`}
              style={styles.dateButton}
            >
              <Text style={styles.dateText}>{formatWeekdayShortDate(record.date)}</Text>
            </Pressable>
            <View style={styles.actions}>
              <Pressable
                onPress={() => onEdit(record.id)}
                accessibilityRole="button"
                accessibilityLabel={`Edit record for ${fullDate}`}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
              >
                <Ionicons name="pencil-outline" size={20} color={colors.water} />
              </Pressable>
              <Pressable
                onPress={() => onDelete(record)}
                accessibilityRole="button"
                accessibilityLabel={`Delete record for ${fullDate}`}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
              >
                <Ionicons name="trash-outline" size={20} color={colors.error} />
              </Pressable>
            </View>
          </View>

            <Pressable
              onPress={() => onEdit(record.id)}
              accessibilityRole="button"
              accessibilityLabel={`Edit stats for ${fullDate}`}
              style={styles.statsRow}
            >
              <View style={styles.statItem}>
                <View style={[styles.dot, { backgroundColor: colors.steps }]} />
                <Text style={styles.statText}>{record.steps.toLocaleString()} steps</Text>
              </View>
              <View style={styles.statItem}>
                <View style={[styles.dot, { backgroundColor: colors.calories }]} />
                <Text style={styles.statText}>{record.calories.toLocaleString()} kcal</Text>
              </View>
              <View style={styles.statItem}>
                <View style={[styles.dot, { backgroundColor: colors.water }]} />
                <Text style={styles.statText}>{record.water.toLocaleString()} ml</Text>
              </View>
    </Pressable>
      </View >
    </Card >
  );
});

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
  },
  body: {
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateButton: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  dateText: {
    ...typography.title,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statText: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.muted,
  },
});
