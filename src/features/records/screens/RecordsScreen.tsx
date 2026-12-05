import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Card, Chip, ConfirmDialog, EmptyState, useToastStore } from '@/core/components';
import { colors, spacing, typography } from '@/core/theme';
import { formatShortMonthDate, formatWeekdayShortDate } from '@/core/utils/date';
import { DateSearchBar } from '@/features/records/components/DateSearchBar';
import { RecordItem } from '@/features/records/components/RecordItem';
import type { HealthRecord } from '@/features/records/model';
import {
  selectFilteredRecords,
  useRecordStore,
} from '@/features/records/store/useRecordStore';
import type { RecordFilterRange } from '@/features/records/utils/dateRange';

const FILTER_CHIPS: readonly { key: RecordFilterRange; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'week', label: 'This week' },
  { key: 'month', label: 'This month' },
];

function formatCountSubtitle(count: number): string {
  if (count === 0) {
    return 'No records';
  }
  if (count === 1) {
    return '1 record';
  }
  return `${count} records`;
}

export function RecordsScreen() {
  const records = useRecordStore((state) => state.records);
  const searchDate = useRecordStore((state) => state.searchDate);
  const filterRange = useRecordStore((state) => state.filterRange);
  const isLoading = useRecordStore((state) => state.isLoading);
  const error = useRecordStore((state) => state.error);
  const loadRecords = useRecordStore((state) => state.loadRecords);
  const setSearchDate = useRecordStore((state) => state.setSearchDate);
  const clearSearch = useRecordStore((state) => state.clearSearch);
  const setFilterRange = useRecordStore((state) => state.setFilterRange);
  const deleteRecord = useRecordStore((state) => state.deleteRecord);
  const undoDelete = useRecordStore((state) => state.undoDelete);
  const showToast = useToastStore((state) => state.showToast);

  const [pendingDelete, setPendingDelete] = useState<HealthRecord | null>(null);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const filteredRecords = useMemo(
    () => selectFilteredRecords({ records, searchDate, filterRange }),
    [records, searchDate, filterRange],
  );

  const handleEdit = useCallback((id: number) => {
    router.push(`/records/${id}`);
  }, []);

  const handleRequestDelete = useCallback((record: HealthRecord) => {
    setPendingDelete(record);
  }, []);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) {
      return;
    }
    const target = pendingDelete;
    setPendingDelete(null);

    const ok = await deleteRecord(target.id);
    if (ok) {
      showToast({
        message: 'Record deleted',
        actionLabel: 'Undo',
        onAction: () => {
          void undoDelete();
        },
      });
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: HealthRecord }) => (
      <RecordItem record={item} onEdit={handleEdit} onDelete={handleRequestDelete} />
    ),
    [handleEdit, handleRequestDelete],
  );

  const showInitialLoading = isLoading && records.length === 0;

  return (
    <View style={styles.screen}>
      <View style={styles.headerSection}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Records</Text>
          <Text style={styles.subtitle}>{formatCountSubtitle(filteredRecords.length)}</Text>
        </View>

        <DateSearchBar
          searchDate={searchDate}
          onSelectDate={(date) => setSearchDate(date)}
          onClear={clearSearch}
        />

        <View style={styles.chipsRow}>
          {FILTER_CHIPS.map((chip) => {
            // A chosen search date overrides the range chips, so chips appear inactive.
            const isSelected = !searchDate && filterRange === chip.key;
            return (
              <Chip
                key={chip.key}
                label={chip.label}
                selected={isSelected}
                onPress={() => {
                  if (searchDate) {
                    clearSearch();
                  }
                  setFilterRange(chip.key);
                }}
              />
            );
          })}
        </View>
      </View>

      {error ? (
        <View style={styles.padded}>
          <Card>
            <EmptyState
              icon="alert-circle-outline"
              title="Could not load records"
              message={error}
              actionLabel="Retry"
              onAction={() => void loadRecords()}
            />
          </Card>
        </View>
      ) : null}

      {showInitialLoading ? (
        <View style={styles.centered} accessibilityLabel="Loading records">
          <ActivityIndicator size="large" color={colors.water} />
        </View>
      ) : (
        <FlatList
          data={filteredRecords}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading && records.length > 0}
              onRefresh={() => void loadRecords()}
              tintColor={colors.water}
              colors={[colors.water]}
            />
          }
          ListEmptyComponent={
            searchDate ? (
              <Card>
                <EmptyState
                  icon="calendar-outline"
                  title="No records for this date"
                  message={`Try another date, or log your activity for ${formatShortMonthDate(searchDate)}.`}
                  actionLabel="Add record for this date"
                  onAction={() =>
                    router.navigate({ pathname: '/add', params: { date: searchDate } })
                  }
                  secondaryActionLabel="Clear search"
                  onSecondaryAction={clearSearch}
                />
              </Card>
            ) : (
              <Card>
                <EmptyState
                  icon="document-text-outline"
                  title="No records yet"
                  message="Log your daily steps, calories, and water intake to see them here."
                  actionLabel="Add your first record"
                  onAction={() => router.navigate('/add')}
                />
              </Card>
            )
          }
        />
      )}

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Delete this record?"
        message={
          pendingDelete
            ? `${formatWeekdayShortDate(pendingDelete.date)}: ${pendingDelete.steps.toLocaleString()} steps, ${pendingDelete.calories.toLocaleString()} kcal, ${pendingDelete.water.toLocaleString()} ml. This cannot be undone.`
            : ''
        }
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.h1,
  },
  subtitle: {
    ...typography.label,
    color: colors.muted,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  padded: {
    paddingHorizontal: spacing.lg,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: 96,
  },
});
