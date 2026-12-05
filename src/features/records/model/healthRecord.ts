import { z } from 'zod';

import { isNotFutureDate, isValidCalendarDate } from '@/core/utils/date';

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

export const healthRecordSchema = z.object({
  date: z
    .string({ error: 'Date is required' })
    .min(1, 'Date is required')
    .refine(isValidCalendarDate, 'Date must be a valid YYYY-MM-DD date')
    .refine(isNotFutureDate, 'Date cannot be in the future'),
  steps: z
    .number({ error: 'Steps must be a number' })
    .int('Steps must be a whole number')
    .min(0, 'Steps must be at least 0')
    .max(100000, 'Steps cannot exceed 100,000'),
  calories: z
    .number({ error: 'Calories must be a number' })
    .int('Calories must be a whole number')
    .min(0, 'Calories must be at least 0')
    .max(10000, 'Calories cannot exceed 10,000'),
  water: z
    .number({ error: 'Water must be a number' })
    .int('Water must be a whole number')
    .min(0, 'Water must be at least 0 ml')
    .max(10000, 'Water cannot exceed 10,000 ml'),
});

export type HealthRecordFormValues = z.infer<typeof healthRecordSchema>;
