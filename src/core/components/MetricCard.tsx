import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/core/theme';

import { Card } from './Card';
import { ProgressBar } from './ProgressBar';
import type { IoniconName } from './TextField';

export interface MetricCardProps {
  icon: IoniconName;
  iconColor: string;
  tintColor: string;
  label: string;
  value: string;
  goalText: string;
  progress: number;
  accessibilityLabel?: string;
}

export function MetricCard({
  icon,
  iconColor,
  tintColor,
  label,
  value,
  goalText,
  progress,
  accessibilityLabel,
}: MetricCardProps) {
  return (
    <Card accessibilityLabel={accessibilityLabel ?? `${label}: ${value}, ${goalText}`}>
      <View style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor: tintColor }]}>
          <Ionicons name={icon} size={22} color={iconColor} />
        </View>
        <View style={styles.textColumn}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      </View>
      <View style={styles.progressSection}>
        <ProgressBar
          progress={progress}
          color={iconColor}
          accessibilityLabel={`${label} progress`}
        />
        <Text style={styles.goalText}>{goalText}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textColumn: {
    flex: 1,
    gap: 2,
  },
  label: {
    ...typography.label,
    color: colors.muted,
    flexShrink: 1,
  },
  value: {
    ...typography.metricValue,
    flexShrink: 1,
  },
  progressSection: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  goalText: {
    ...typography.caption,
    flexShrink: 1,
  },
});
