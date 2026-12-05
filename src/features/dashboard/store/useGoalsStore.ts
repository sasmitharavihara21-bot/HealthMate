import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type GoalMetric = 'steps' | 'calories' | 'water';

export const GOAL_LIMITS: Record<
  GoalMetric,
  { min: number; max: number; step: number; defaultValue: number }
> = {
  steps: { min: 1000, max: 50000, step: 500, defaultValue: 10000 },
  calories: { min: 100, max: 5000, step: 50, defaultValue: 600 },
  water: { min: 500, max: 8000, step: 250, defaultValue: 2500 },
};

export const DEFAULT_GOALS = {
  steps: GOAL_LIMITS.steps.defaultValue,
  calories: GOAL_LIMITS.calories.defaultValue,
  water: GOAL_LIMITS.water.defaultValue,
} as const;

function clampGoal(metric: GoalMetric, value: number): number {
  const { min, max } = GOAL_LIMITS[metric];
  if (!Number.isFinite(value)) {
    return GOAL_LIMITS[metric].defaultValue;
  }
  return Math.max(min, Math.min(max, Math.round(value)));
}

export interface GoalsState {
  stepsGoal: number;
  caloriesGoal: number;
  waterGoal: number;
  _hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setGoal: (metric: GoalMetric, value: number) => void;
  resetGoals: () => void;
}

      export const useGoalsStore = create<GoalsState>()(
        persist(
          (set) => ({
            stepsGoal: DEFAULT_GOALS.steps,
            caloriesGoal: DEFAULT_GOALS.calories,
            waterGoal: DEFAULT_GOALS.water,
            _hasHydrated: false,
            setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),
            setGoal: (metric, value) => {
              const clamped = clampGoal(metric, value);
              if (metric === 'steps') {
                set({ stepsGoal: clamped });
              } else if (metric === 'calories') {
                set({ caloriesGoal: clamped });
              } else {
                set({ waterGoal: clamped });
              }
            },
            resetGoals: () =>
              set({
                stepsGoal: DEFAULT_GOALS.steps,
                caloriesGoal: DEFAULT_GOALS.calories,
                waterGoal: DEFAULT_GOALS.water,
              }),
          }),
{
  name: 'healthmate-goals',
    version: 1,
      storage: createJSONStorage(() => AsyncStorage),
        partialize: (state) => ({
          stepsGoal: state.stepsGoal,
          caloriesGoal: state.caloriesGoal,
          waterGoal: state.waterGoal,
        }),
          onRehydrateStorage: () => (state) => {
            state?.setHasHydrated(true);
          },
    },
  ),
);
