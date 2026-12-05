import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DEFAULT_GOALS,
  GOAL_LIMITS,
  useGoalsStore,
} from '@/features/dashboard/store/useGoalsStore';

describe('useGoalsStore', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    useGoalsStore.getState().resetGoals();
  });

  it('clamps goals at both min and max limits', () => {
    const store = useGoalsStore.getState();

    store.setGoal('steps', 100);
    expect(useGoalsStore.getState().stepsGoal).toBe(GOAL_LIMITS.steps.min);
    store.setGoal('steps', 999999);
    expect(useGoalsStore.getState().stepsGoal).toBe(GOAL_LIMITS.steps.max);

    store.setGoal('calories', 10);
    expect(useGoalsStore.getState().caloriesGoal).toBe(GOAL_LIMITS.calories.min);
    store.setGoal('calories', 99999);
    expect(useGoalsStore.getState().caloriesGoal).toBe(GOAL_LIMITS.calories.max);

    store.setGoal('water', 50);
    expect(useGoalsStore.getState().waterGoal).toBe(GOAL_LIMITS.water.min);
    store.setGoal('water', 99999);
    expect(useGoalsStore.getState().waterGoal).toBe(GOAL_LIMITS.water.max);
  });

  it('resets goals to defaults', () => {
    useGoalsStore.getState().setGoal('steps', 15000);
    useGoalsStore.getState().setGoal('calories', 900);
    useGoalsStore.getState().setGoal('water', 3500);

    useGoalsStore.getState().resetGoals();

    expect(useGoalsStore.getState().stepsGoal).toBe(DEFAULT_GOALS.steps);
    expect(useGoalsStore.getState().caloriesGoal).toBe(DEFAULT_GOALS.calories);
    expect(useGoalsStore.getState().waterGoal).toBe(DEFAULT_GOALS.water);
  });

  it('persists goals to AsyncStorage and rehydrates them', async () => {
    useGoalsStore.getState().setGoal('steps', 12500);

    const saved = await AsyncStorage.getItem('healthmate-goals');
    expect(saved).toBeTruthy();
    expect(JSON.parse(saved as string).state.stepsGoal).toBe(12500);

    // Reset in-memory state, then write persisted payload and rehydrate from AsyncStorage
    useGoalsStore.setState({ stepsGoal: DEFAULT_GOALS.steps, _hasHydrated: false });
    await AsyncStorage.setItem(
      'healthmate-goals',
      JSON.stringify({
        state: { stepsGoal: 12500, caloriesGoal: 600, waterGoal: 2500 },
        version: 1,
      }),
    );
    await useGoalsStore.persist.rehydrate();

    expect(useGoalsStore.getState().stepsGoal).toBe(12500);
    expect(useGoalsStore.getState()._hasHydrated).toBe(true);
  });
});
