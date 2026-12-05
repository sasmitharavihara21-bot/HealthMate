import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useToastStore } from '@/core/components';
import { getTodayDateString, isNotFutureDate, isValidCalendarDate } from '@/core/utils/date';
import { RecordForm } from '@/features/records/components/RecordForm';
import type { HealthRecordInput } from '@/features/records/model';
import { useRecordStore } from '@/features/records/store/useRecordStore';

export function AddRecordScreen() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  const addRecord = useRecordStore((state) => state.addRecord);
  const isLoading = useRecordStore((state) => state.isLoading);
  const error = useRecordStore((state) => state.error);
  const showToast = useToastStore((state) => state.showToast);

  const [formKey, setFormKey] = useState(0);

  const initialDate =
    date && isValidCalendarDate(date) && isNotFutureDate(date) ? date : getTodayDateString();

  const handleSubmit = async (values: HealthRecordInput) => {
    const ok = await addRecord(values);
    if (ok) {
      showToast({ message: 'Record saved' });
      setFormKey((prev) => prev + 1);
      router.navigate('/records');
    }
  };

  return (
    <RecordForm
      key={`${initialDate}-${formKey}`}
      mode="add"
      initialValues={{ date: initialDate }}
      onSubmit={handleSubmit}
      onCancel={() => router.back()}
      isSubmitting={isLoading}
      errorMessage={error}
    />
  );
}
