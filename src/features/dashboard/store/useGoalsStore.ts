import { create } from 'zustand';

export const DEFAULT_GOALS = {
  steps: 10000,
  calories: 600,
  water: 2500,
} as const;

export interface GoalsState {
  stepsGoal: number;
  caloriesGoal: number;
  waterGoal: number;
  setGoals: (goals: Partial<Pick<GoalsState, 'stepsGoal' | 'caloriesGoal' | 'waterGoal'>>) => void;
  resetGoals: () => void;
}

export const useGoalsStore = create<GoalsState>((set) => ({
  stepsGoal: DEFAULT_GOALS.steps,
  caloriesGoal: DEFAULT_GOALS.calories,
  waterGoal: DEFAULT_GOALS.water,
  setGoals: (goals) => set((state) => ({ ...state, ...goals })),
  resetGoals: () =>
    set({
      stepsGoal: DEFAULT_GOALS.steps,
      caloriesGoal: DEFAULT_GOALS.calories,
      waterGoal: DEFAULT_GOALS.water,
    }),
}));
