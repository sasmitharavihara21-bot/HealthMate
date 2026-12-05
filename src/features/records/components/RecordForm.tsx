import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Card, Chip, GhostButton, PrimaryButton, TextField } from '@/core/components';
import { colors, fontFamily, radius, spacing, typography } from '@/core/theme';
import {
  formatLocalDate,
  formatSlashDate,
  getTodayDateString,
  parseLocalDate,
} from '@/core/utils/date';
import {
  healthRecordFormSchema,
  RECORD_LIMITS,
  type HealthRecordFormStrings,
  type HealthRecordInput,
} from '@/features/records/model';

const WATER_QUICK_ADD_AMOUNTS = [250, 500, 1000] as const;

export interface RecordFormProps {
  mode: 'add' | 'edit';
  initialValues?: Partial<HealthRecordInput>;
  onSubmit: (values: HealthRecordInput) => Promise<void> | void;
  onCancel: () => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

function buildDefaultValues(initialValues?: Partial<HealthRecordInput>): HealthRecordFormStrings {
  return {
    date: initialValues?.date ?? getTodayDateString(),
    steps: initialValues?.steps !== undefined ? String(initialValues.steps) : '',
    calories: initialValues?.calories !== undefined ? String(initialValues.calories) : '',
    water: initialValues?.water !== undefined ? String(initialValues.water) : '',
  };
}

export function RecordForm({
  mode,
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  errorMessage,
}: RecordFormProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<HealthRecordFormStrings>({
    resolver: zodResolver(healthRecordFormSchema),
    defaultValues: buildDefaultValues(initialValues),
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });

  const handleFormSubmit = handleSubmit((values) => {
    return onSubmit({
      date: values.date,
      steps: Number(values.steps.trim()),
      calories: Number(values.calories.trim()),
      water: Number(values.water.trim()),
    });
  });

  const handleQuickAddWater = (amount: number) => {
    const raw = getValues('water').trim();
    const current = /^\d+$/.test(raw) ? Number(raw) : 0;
    const next = Math.min(RECORD_LIMITS.waterMax, current + amount);
    setValue('water', String(next), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: Boolean(errors.water),
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {errorMessage ? (
          <View style={styles.bannerError} accessibilityRole="alert">
            <Ionicons name="alert-circle-outline" size={20} color={colors.error} />
            <Text style={styles.bannerErrorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <Card style={styles.formCard}>
          <Controller
            control={control}
            name="date"
            render={({ field: { value, onChange } }) => {
              const hasError = Boolean(errors.date?.message);
              const handleDateChange = (_event: DateTimePickerEvent, selected?: Date) => {
                if (Platform.OS !== 'ios') {
                  setShowDatePicker(false);
                }
                if (selected) {
                  onChange(formatLocalDate(selected));
                }
              };

              return (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Date</Text>
                  <Pressable
                    onPress={() => setShowDatePicker((prev) => !prev)}
                    accessibilityRole="button"
                    accessibilityLabel="Select date"
                    style={[styles.dateButton, hasError && styles.dateButtonError]}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={20}
                      color={hasError ? colors.error : colors.ink}
                      style={styles.dateIcon}
                    />
                    <Text style={styles.dateText}>{formatSlashDate(value)}</Text>
                    <Ionicons name="chevron-down" size={18} color={colors.muted} />
                  </Pressable>
                  {hasError ? (
                    <Text style={styles.errorText} accessibilityRole="alert">
                      {errors.date?.message}
                    </Text>
                  ) : (
                    <Text style={styles.hintText}>Today or earlier</Text>
                  )}
                  {showDatePicker ? (
                    <DateTimePicker
                      value={parseLocalDate(value)}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      maximumDate={new Date()}
                      onChange={handleDateChange}
                    />
                  ) : null}
                </View>
              );
            }}
          />

          <Controller
            control={control}
            name="steps"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                label="Steps"
                leftIcon="footsteps-outline"
                leftIconColor={colors.steps}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="e.g. 8500"
                keyboardType="number-pad"
                returnKeyType="next"
                error={errors.steps?.message}
                hint="Whole number, 0 to 100,000"
                accessibilityLabel="Steps"
              />
            )}
          />

          <Controller
            control={control}
            name="calories"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                label="Calories burned (kcal)"
                leftIcon="flame-outline"
                leftIconColor={colors.calories}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="e.g. 420"
                keyboardType="number-pad"
                returnKeyType="next"
                error={errors.calories?.message}
                hint="Whole number, 0 to 10,000"
                accessibilityLabel="Calories burned in kcal"
              />
            )}
          />

          <Controller
            control={control}
            name="water"
            render={({ field: { value, onChange, onBlur } }) => (
              <View style={styles.waterSection}>
                <TextField
                  label="Water intake (ml)"
                  leftIcon="water-outline"
                  leftIconColor={colors.water}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="e.g. 1500"
                  keyboardType="number-pad"
                  returnKeyType="done"
                  error={errors.water?.message}
                  hint="Whole number, 0 to 10,000"
                  accessibilityLabel="Water intake in ml"
                />
                <View style={styles.chipsRow}>
                  {WATER_QUICK_ADD_AMOUNTS.map((amount) => (
                    <Chip
                      key={amount}
                      label={`+${amount} ml`}
                      onPress={() => handleQuickAddWater(amount)}
                      accessibilityLabel={`Add ${amount} ml water`}
                      style={styles.waterChip}
                    />
                  ))}
                </View>
              </View>
            )}
          />
        </Card>

        <View style={styles.actions}>
          <PrimaryButton
            label={mode === 'edit' ? 'Update' : 'Save'}
            onPress={() => void handleFormSubmit()}
            loading={isSubmitting}
            disabled={isSubmitting}
            accessibilityLabel={mode === 'edit' ? 'Update record' : 'Save record'}
          />
          <GhostButton
            label="Cancel"
            onPress={onCancel}
            color={colors.muted}
            disabled={isSubmitting}
            accessibilityLabel="Cancel"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  container: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  bannerError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorTint,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  bannerErrorText: {
    flex: 1,
    fontFamily: fontFamily.medium,
    fontSize: 14,
    color: colors.error,
  },
  formCard: {
    gap: spacing.lg,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  fieldLabel: {
    ...typography.label,
  },
  dateButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  dateButtonError: {
    borderColor: colors.error,
  },
  dateIcon: {
    marginRight: spacing.sm,
  },
  dateText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: colors.ink,
  },
  errorText: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.error,
  },
  hintText: {
    ...typography.caption,
  },
  waterSection: {
    gap: spacing.sm,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  waterChip: {
    paddingHorizontal: spacing.md,
  },
  actions: {
    gap: spacing.sm,
  },
});
