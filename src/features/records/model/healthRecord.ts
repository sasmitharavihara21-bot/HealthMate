import { z } from 'zod';

import { isNotFutureDate, isValidCalendarDate } from '@/core/utils/date';

export const RECORD_LIMITS = {
  stepsMax: 100000,
  caloriesMax: 10000,
  waterMax: 10000,
} as const;

export interface HealthRecord {
  id: number;
  date: string;
  steps: number;
  calories: number;
  water: number;
}

export type HealthRecordInput = Omit<HealthRecord, 'id'>;

export interface DailyTotals {
  date: string;
  steps: number;
  calories: number;
  water: number;
}

const dateFieldSchema = z
  .string({ error: 'Date is required' })
  .min(1, 'Date is required')
  .refine(isValidCalendarDate, 'Date must be a valid YYYY-MM-DD date')
  .refine(isNotFutureDate, 'Date cannot be in the future');

export const healthRecordSchema = z.object({
  date: dateFieldSchema,
  steps: z
    .number({ error: 'Enter a whole number from 0 to 100,000' })
    .int('Enter a whole number from 0 to 100,000')
    .min(0, 'Enter a whole number from 0 to 100,000')
    .max(RECORD_LIMITS.stepsMax, 'Enter a whole number from 0 to 100,000'),
  calories: z
    .number({ error: 'Enter a whole number from 0 to 10,000' })
    .int('Enter a whole number from 0 to 10,000')
    .min(0, 'Enter a whole number from 0 to 10,000')
    .max(RECORD_LIMITS.caloriesMax, 'Enter a whole number from 0 to 10,000'),
  water: z
    .number({ error: 'Enter a whole number from 0 to 10,000' })
    .int('Enter a whole number from 0 to 10,000')
    .min(0, 'Enter a whole number from 0 to 10,000')
    .max(RECORD_LIMITS.waterMax, 'Enter a whole number from 0 to 10,000'),
});

function createIntStringField(max: number, message: string) {
  return z
    .string()
    .trim()
    .min(1, message)
    .refine((val) => /^\d+$/.test(val), message)
    .refine((val) => {
      const parsed = Number(val);
      return Number.isInteger(parsed) && parsed >= 0 && parsed <= max;
    }, message);
}

export const healthRecordFormSchema = z.object({
  date: dateFieldSchema,
  steps: createIntStringField(RECORD_LIMITS.stepsMax, 'Enter a whole number from 0 to 100,000'),
  calories: createIntStringField(
    RECORD_LIMITS.caloriesMax,
    'Enter a whole number from 0 to 10,000',
  ),
  water: createIntStringField(RECORD_LIMITS.waterMax, 'Enter a whole number from 0 to 10,000'),
});

export type HealthRecordFormValues = z.infer<typeof healthRecordSchema>;
export type HealthRecordFormStrings = z.infer<typeof healthRecordFormSchema>;
