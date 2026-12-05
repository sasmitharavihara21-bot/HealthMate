import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { Card, EmptyState, GhostButton } from '@/core/components';
import { colors, fontFamily, radius, spacing, typography } from '@/core/theme';
import {
  formatShortDayMonth,
  formatWeekdayShort,
  getDayInitial,
  getTodayDateString,
} from '@/core/utils/date';
import {
  GOAL_LIMITS,
  type GoalMetric,
  useGoalsStore,
} from '@/features/dashboard/store/useGoalsStore';
import { getRangeStats, type InsightsRange } from '@/features/insights/stats';
import { useRecordStore } from '@/features/records/store/useRecordStore';

interface GoalRowConfig {
  metric: GoalMetric;
  label: string;
  unit: string;
  color: string;
  value: number;
}

export function InsightsScreen() {
  const [range, setRange] = useState<InsightsRange>('week');

  const records = useRecordStore((state) => state.records);
  const isLoading = useRecordStore((state) => state.isLoading);
  const error = useRecordStore((state) => state.error);
  const loadRecords = useRecordStore((state) => state.loadRecords);

  const stepsGoal = useGoalsStore((state) => state.stepsGoal);
  const caloriesGoal = useGoalsStore((state) => state.caloriesGoal);
  const waterGoal = useGoalsStore((state) => state.waterGoal);
  const setGoal = useGoalsStore((state) => state.setGoal);
  const resetGoals = useGoalsStore((state) => state.resetGoals);

  useEffect(() => {
    if (records.length === 0) {
      void loadRecords();
    }
  }, [records.length, loadRecords]);

  const today = getTodayDateString();
  const stats = useMemo(
    () => getRangeStats(records, range, { stepsGoal, caloriesGoal, waterGoal }, today),
    [records, range, stepsGoal, caloriesGoal, waterGoal, today],
  );

  const chartData = useMemo(() => {
    const total = stats.dailyTotals.length;
    return stats.dailyTotals.map((day, index) => {
      let label = '';
      if (range === 'week') {
        label = getDayInitial(day.date);
      } else if (index === 0 || index === total - 1 || (index + 1) % 5 === 0) {
        label = String(Number(day.date.split('-')[2]));
      }
      return {
        value: day.steps,
        label,
        frontColor: colors.steps,
      };
    });
  }, [stats.dailyTotals, range]);

  const bestDayDisplay = stats.bestDay
    ? range === 'week'
      ? formatWeekdayShort(stats.bestDay)
      : formatShortDayMonth(stats.bestDay)
    : '–';

  const streakDisplay = !stats.hasData
    ? '–'
    : stats.goalStreak === 1
      ? '1 day'
      : `${stats.goalStreak} days`;

  const avgStepsDisplay = stats.hasData ? stats.averageSteps.toLocaleString() : '–';

  const chartSummary = `Steps bar chart for the past ${range === 'week' ? '7' : '30'} days. Average ${stats.averageSteps.toLocaleString()} steps per day against a ${stepsGoal.toLocaleString()} steps goal.`;

  const goalRows: readonly GoalRowConfig[] = [
    { metric: 'steps', label: 'Steps', unit: 'steps', color: colors.steps, value: stepsGoal },
    {
      metric: 'calories',
      label: 'Calories',
      unit: 'kcal',
      color: colors.calories,
      value: caloriesGoal,
    },
    { metric: 'water', label: 'Water', unit: 'ml', color: colors.water, value: waterGoal },
  ];

  const showInitialLoading = isLoading && records.length === 0;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.subtitle}>Trends and daily goals</Text>
      </View>

      <View style={styles.segmentedControl} accessibilityRole="tablist">
        {(['week', 'month'] as const).map((option) => {
          const selected = range === option;
          return (
            <Pressable
              key={option}
              onPress={() => setRange(option)}
              accessibilityRole="tab"
              accessibilityLabel={option === 'week' ? 'Week' : 'Month'}
              accessibilityState={{ selected }}
              style={[styles.segmentButton, selected && styles.segmentButtonSelected]}
            >
              <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
                {option === 'week' ? 'Week' : 'Month'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? (
        <Card>
          <EmptyState
            icon="alert-circle-outline"
            title="Could not load insights"
            message={error}
            actionLabel="Retry"
            onAction={() => void loadRecords()}
          />
        </Card>
      ) : null}

      {showInitialLoading ? (
        <View style={styles.centered} accessibilityLabel="Loading insights">
          <ActivityIndicator size="large" color={colors.water} />
        </View>
      ) : !stats.hasData ? (
        <Card>
          <EmptyState
            icon="bar-chart-outline"
            title="No data yet"
            message="Add a few records to see your trends."
            actionLabel="Add a record"
            onAction={() => router.navigate('/add')}
          />
        </Card>
      ) : (
        <>
          <View style={styles.tilesRow}>
            <Card style={styles.tile}>
              <Text style={styles.tileLabel}>Avg steps</Text>
              <Text style={styles.tileValue}>{avgStepsDisplay}</Text>
            </Card>
            <Card style={styles.tile}>
              <Text style={styles.tileLabel}>Goal streak</Text>
              <Text style={styles.tileValue}>{streakDisplay}</Text>
            </Card>
            <Card style={styles.tile}>
              <Text style={styles.tileLabel}>Best day</Text>
              <Text style={styles.tileValue}>{bestDayDisplay}</Text>
            </Card>
          </View>

          <Card accessibilityLabel={chartSummary}>
            <Text style={styles.sectionTitle}>
              {range === 'week' ? 'Steps this week' : 'Steps this month'}
            </Text>
            <View style={styles.chartWrapper}>
              <BarChart
                data={chartData}
                barWidth={range === 'week' ? 24 : 6}
                spacing={range === 'week' ? 18 : 4}
                roundedTop
                hideRules
                xAxisThickness={0}
                yAxisThickness={0}
                noOfSections={3}
                height={160}
                showReferenceLine1
                referenceLine1Position={stepsGoal}
                referenceLine1Config={{
                  color: colors.muted,
                  dashWidth: 4,
                  dashGap: 4,
                  thickness: 1,
                }}
                yAxisTextStyle={styles.axisText}
                xAxisLabelTextStyle={styles.axisText}
              />
            </View>
          </Card>
        </>
      )}

      <Card style={styles.goalsCard}>
        <Text style={styles.sectionTitle}>Daily goals</Text>
        <View style={styles.goalsList}>
          {goalRows.map((row) => {
            const limits = GOAL_LIMITS[row.metric];
            const atMin = row.value <= limits.min;
            const atMax = row.value >= limits.max;
            const metricLower = row.label.toLowerCase();

            return (
              <View key={row.metric} style={styles.goalRow}>
                <View style={styles.goalLabelGroup}>
                  <View style={[styles.dot, { backgroundColor: row.color }]} />
                  <Text style={styles.goalName}>{row.label}</Text>
                </View>
                <View style={styles.stepperGroup}>
                  <Pressable
                    onPress={() => setGoal(row.metric, row.value - limits.step)}
                    disabled={atMin}
                    accessibilityRole="button"
                    accessibilityLabel={`Decrease ${metricLower} goal`}
                    accessibilityState={{ disabled: atMin }}
                    style={({ pressed }) => [
                      styles.stepButton,
                      atMin && styles.stepButtonDisabled,
                      pressed && !atMin && styles.pressed,
                    ]}
                  >
                    <Ionicons name="remove" size={20} color={colors.ink} />
                  </Pressable>
                  <Text style={styles.goalValue}>
                    {row.value.toLocaleString()} {row.unit}
                  </Text>
                  <Pressable
                    onPress={() => setGoal(row.metric, row.value + limits.step)}
                    disabled={atMax}
                    accessibilityRole="button"
                    accessibilityLabel={`Increase ${metricLower} goal`}
                    accessibilityState={{ disabled: atMax }}
                    style={({ pressed }) => [
                      styles.stepButton,
                      atMax && styles.stepButtonDisabled,
                      pressed && !atMax && styles.pressed,
                    ]}
                  >
                    <Ionicons name="add" size={20} color={colors.ink} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
        <GhostButton
          label="Reset to defaults"
          onPress={resetGoals}
          color={colors.muted}
          accessibilityLabel="Reset goals to defaults"
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: 96,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    ...typography.h1,
  },
  subtitle: {
    ...typography.body,
    color: colors.muted,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 4,
  },
  segmentButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
    segmentButtonSelected: {
      backgroundColor: colors.water,
    },
    segmentText: {
      fontFamily: fontFamily.semibold,
      fontSize: 15,
      color: colors.ink,
    },
      segmentTextSelected: {
        color: colors.white,
      },
      centered: {
        paddingVertical: spacing.xxl,
        alignItems: 'center',
        justifyContent: 'center',
      },
      tilesRow: {
        flexDirection: 'row',
        gap: spacing.sm,
      },
      tile: {
        flex: 1,
        padding: spacing.md,
        gap: spacing.xs,
      },
      tileLabel: {
        ...typography.caption,
      },
      tileValue: {
        fontFamily: fontFamily.bold,
        fontSize: 18,
        color: colors.ink,
      },
      sectionTitle: {
        ...typography.title,
        marginBottom: spacing.sm,
      },
      chartWrapper: {
        alignItems: 'center',
        overflow: 'hidden',
      },
      axisText: {
        fontFamily: fontFamily.regular,
        fontSize: 11,
        color: colors.muted,
      },
      goalsCard: {
        gap: spacing.sm,
      },
      goalsList: {
        gap: spacing.sm,
      },
      goalRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 44,
      },
      goalLabelGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
      },
      dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
      },
      goalName: {
        ...typography.label,
      },
      stepperGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
      },
      stepButton: {
        width: 44,
        height: 44,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
      },
      stepButtonDisabled: {
        opacity: 0.35,
      },
      pressed: {
        opacity: 0.7,
      },
      goalValue: {
        minWidth: 96,
        textAlign: 'center',
        fontFamily: fontFamily.semibold,
        fontSize: 14,
        color: colors.ink,
      },
    });
