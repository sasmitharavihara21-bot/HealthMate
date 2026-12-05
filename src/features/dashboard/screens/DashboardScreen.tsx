import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { Card, EmptyState, MetricCard, PrimaryButton } from '@/core/components';
import { colors, fontFamily, radius, spacing, typography } from '@/core/theme';
import { formatDisplayDate, getDayInitial, getTodayDateString } from '@/core/utils/date';
import { DEFAULT_GOALS, useGoalsStore } from '@/features/dashboard/store/useGoalsStore';
import {
  selectLastNDaysTotals,
  useRecordStore,
} from '@/features/records/store/useRecordStore';

function DashboardSkeleton() {
  return (
    <View style={styles.skeletonGroup} accessibilityLabel="Loading dashboard">
      {[0, 1, 2].map((key) => (
        <Card key={key} style={styles.skeletonCard}>
          <View style={styles.skeletonRow}>
            <View style={styles.skeletonIcon} />
            <View style={styles.skeletonLines}>
              <View style={styles.skeletonLabel} />
              <View style={styles.skeletonValue} />
            </View>
          </View>
          <View style={styles.skeletonBar} />
        </Card>
      ))}
    </View>
  );
}

export function DashboardScreen() {
  const records = useRecordStore((state) => state.records);
  const todayTotals = useRecordStore((state) => state.todayTotals);
  const isLoading = useRecordStore((state) => state.isLoading);
  const error = useRecordStore((state) => state.error);
  const loadRecords = useRecordStore((state) => state.loadRecords);

  const rawStepsGoal = useGoalsStore((state) => state.stepsGoal);
  const rawCaloriesGoal = useGoalsStore((state) => state.caloriesGoal);
  const rawWaterGoal = useGoalsStore((state) => state.waterGoal);
  const goalsHydrated = useGoalsStore((state) => state._hasHydrated);

  const stepsGoal = rawStepsGoal > 0 ? rawStepsGoal : DEFAULT_GOALS.steps;
  const caloriesGoal = rawCaloriesGoal > 0 ? rawCaloriesGoal : DEFAULT_GOALS.calories;
  const waterGoal = rawWaterGoal > 0 ? rawWaterGoal : DEFAULT_GOALS.water;

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const todayStr = getTodayDateString();
  const weeklyWaterData = useMemo(() => {
    const days = selectLastNDaysTotals(records, 7);
    return days.map((day) => ({
      value: day.water,
      label: getDayInitial(day.date),
      frontColor: day.date === todayStr ? colors.water : colors.waterLight,
    }));
  }, [records, todayStr]);

  const showInitialSkeleton = !goalsHydrated || (isLoading && records.length === 0);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isLoading && records.length > 0}
          onRefresh={() => void loadRecords()}
          tintColor={colors.water}
          colors={[colors.water]}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Today</Text>
        <Text style={styles.dateSubtitle}>{formatDisplayDate()}</Text>
      </View>

      {error ? (
        <Card>
          <EmptyState
            icon="alert-circle-outline"
            title="Could not load health data"
            message={error}
            actionLabel="Retry"
            onAction={() => void loadRecords()}
          />
        </Card>
      ) : null}

      {showInitialSkeleton ? (
        <DashboardSkeleton />
      ) : (
        <>
          <MetricCard
            icon="footsteps"
            iconColor={colors.steps}
            tintColor={colors.stepsTint}
            label="Steps"
            value={todayTotals.steps.toLocaleString()}
            goalText={`Goal: ${stepsGoal.toLocaleString()} steps`}
            progress={todayTotals.steps / stepsGoal}
          />

          <MetricCard
            icon="flame"
            iconColor={colors.calories}
            tintColor={colors.caloriesTint}
            label="Calories"
            value={`${todayTotals.calories.toLocaleString()} kcal`}
            goalText={`Goal: ${caloriesGoal.toLocaleString()} kcal`}
            progress={todayTotals.calories / caloriesGoal}
          />

          <MetricCard
            icon="water"
            iconColor={colors.water}
            tintColor={colors.waterTint}
            label="Water"
            value={`${todayTotals.water.toLocaleString()} ml`}
            goalText={`Goal: ${waterGoal.toLocaleString()} ml`}
            progress={todayTotals.water / waterGoal}
          />

          <Card accessibilityLabel="Water this week bar chart">
            <Text style={styles.chartTitle}>Water this week</Text>
            <View style={styles.chartWrapper}>
              <BarChart
                data={weeklyWaterData}
                barWidth={24}
                spacing={18}
                roundedTop
                hideRules
                xAxisThickness={0}
                yAxisThickness={0}
                noOfSections={3}
                height={150}
                yAxisTextStyle={styles.axisText}
                xAxisLabelTextStyle={styles.axisText}
                isAnimated
              />
            </View>
          </Card>

          <PrimaryButton
            label="Add today's record"
            onPress={() => router.navigate('/add')}
            style={styles.addButton}
          />
        </>
      )}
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
    paddingBottom: spacing.xxl,
  },
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h1,
  },
  dateSubtitle: {
    ...typography.body,
    color: colors.muted,
  },
  chartTitle: {
    ...typography.title,
    marginBottom: spacing.md,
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
  addButton: {
    width: '100%',
    marginTop: spacing.xs,
  },
  skeletonGroup: {
    gap: spacing.md,
  },
  skeletonCard: {
    gap: spacing.md,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  skeletonIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.track,
  },
  skeletonLines: {
    flex: 1,
    gap: spacing.sm,
  },
  skeletonLabel: {
    width: '35%',
    height: 12,
    borderRadius: radius.sm,
    backgroundColor: colors.track,
  },
  skeletonValue: {
    width: '55%',
    height: 24,
    borderRadius: radius.sm,
    backgroundColor: colors.track,
  },
  skeletonBar: {
    width: '100%',
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
  },
});
