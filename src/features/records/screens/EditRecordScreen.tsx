import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ConfirmDialog, EmptyState, useToastStore } from '@/core/components';
import { colors, spacing } from '@/core/theme';
import { formatDisplayDateFromStr } from '@/core/utils/date';
import { RecordForm } from '@/features/records/components/RecordForm';
import type { HealthRecord, HealthRecordInput } from '@/features/records/model';
import { useRecordStore } from '@/features/records/store/useRecordStore';

export function EditRecordScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const navigation = useNavigation();

  const getRecordById = useRecordStore((state) => state.getRecordById);
  const updateRecord = useRecordStore((state) => state.updateRecord);
  const deleteRecord = useRecordStore((state) => state.deleteRecord);
  const undoDelete = useRecordStore((state) => state.undoDelete);
  const isLoading = useRecordStore((state) => state.isLoading);
  const error = useRecordStore((state) => state.error);
  const showToast = useToastStore((state) => state.showToast);

  const numericId = Number(id);
  const isValidId = Boolean(id) && Number.isInteger(numericId) && numericId > 0;

  const [record, setRecord] = useState<HealthRecord | null>(null);
  const [fetching, setFetching] = useState(isValidId);
  const [confirmVisible, setConfirmVisible] = useState(false);

  useEffect(() => {
    if (!isValidId) {
      return;
    }
    let active = true;
    getRecordById(numericId)
      .then((found) => {
        if (active) {
          setRecord(found);
          setFetching(false);
        }
      })
      .catch(() => {
        if (active) {
          setRecord(null);
          setFetching(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isValidId, numericId, getRecordById]);

  useLayoutEffect(() => {
    if (!record) {
      return;
    }
    navigation.setOptions({
      title: formatDisplayDateFromStr(record.date),
      headerRight: () => (
        <Pressable
          onPress={() => setConfirmVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Delete record"
          style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
        >
          <Ionicons name="trash-outline" size={22} color={colors.error} />
        </Pressable>
      ),
    });
  }, [navigation, record]);

  if (fetching) {
    return (
      <View style={styles.centered} accessibilityLabel="Loading record">
        <ActivityIndicator size="large" color={colors.water} />
      </View>
    );
  }

  if (!record) {
    return (
      <View style={styles.centered}>
        <EmptyState
          icon="document-text-outline"
          title="Record not found"
          message="This health record may have been deleted."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const formattedDate = formatDisplayDateFromStr(record.date);

  const handleUpdate = async (values: HealthRecordInput) => {
    const ok = await updateRecord(record.id, values);
    if (ok) {
      showToast({ message: 'Record updated' });
      router.back();
    }
  };

  const handleConfirmDelete = async () => {
    setConfirmVisible(false);
    const ok = await deleteRecord(record.id);
    if (ok) {
      showToast({
        message: 'Record deleted',
        actionLabel: 'Undo',
        onAction: () => {
          void undoDelete();
        },
      });
      router.back();
    }
  };

  return (
    <>
      <RecordForm
        mode="edit"
        initialValues={{
          date: record.date,
          steps: record.steps,
          calories: record.calories,
          water: record.water,
        }}
        onSubmit={handleUpdate}
        onCancel={() => router.back()}
        isSubmitting={isLoading}
        errorMessage={error}
      />
      <ConfirmDialog
        visible={confirmVisible}
        title="Delete record"
        message={`Delete the health record from ${formattedDate}?`}
        onCancel={() => setConfirmVisible(false)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  headerButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
