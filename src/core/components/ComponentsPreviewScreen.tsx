import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Card,
  Chip,
  ConfirmDialog,
  EmptyState,
  GhostButton,
  MetricCard,
  PrimaryButton,
  ProgressBar,
  TextField,
} from '@/core/components';
import { colors, spacing, typography } from '@/core/theme';

export function ComponentsPreviewScreen() {
  const [textValue, setTextValue] = useState('6500');
  const [selectedChip, setSelectedChip] = useState<'today' | 'week'>('today');
  const [dialogVisible, setDialogVisible] = useState(false);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Text style={styles.sectionTitle}>MetricCard & ProgressBar</Text>
      <MetricCard
        icon="footsteps"
        iconColor={colors.steps}
        tintColor={colors.stepsTint}
        label="Steps"
        value="7,420"
        goalText="74% of 10,000 daily goal"
        progress={0.742}
      />
      <MetricCard
        icon="flame"
        iconColor={colors.calories}
        tintColor={colors.caloriesTint}
        label="Calories"
        value="1,850 kcal"
        goalText="93% of 2,000 kcal goal"
        progress={0.925}
      />
      <MetricCard
        icon="water"
        iconColor={colors.water}
        tintColor={colors.waterTint}
        label="Water"
        value="1,600 ml"
        goalText="64% of 2,500 ml goal"
        progress={0.64}
      />

      <Text style={styles.sectionTitle}>Card & Standalone ProgressBar</Text>
      <Card>
        <Text style={styles.cardHeading}>Daily Goal Completion</Text>
        <ProgressBar progress={0.78} color={colors.steps} accessibilityLabel="Overall progress" />
      </Card>

      <Text style={styles.sectionTitle}>Buttons</Text>
      <View style={styles.row}>
        <PrimaryButton label="Save Record" onPress={() => {}} style={styles.flexItem} />
        <PrimaryButton
          label="Delete"
          variant="danger"
          onPress={() => setDialogVisible(true)}
          style={styles.flexItem}
        />
      </View>
      <View style={styles.row}>
        <GhostButton label="Cancel" onPress={() => {}} color={colors.muted} />
        <GhostButton label="View All" onPress={() => {}} />
      </View>

      <Text style={styles.sectionTitle}>Chips</Text>
      <View style={styles.row}>
        <Chip
          label="Today"
          icon="today-outline"
          selected={selectedChip === 'today'}
          onPress={() => setSelectedChip('today')}
        />
        <Chip
          label="This Week"
          icon="calendar-outline"
          selected={selectedChip === 'week'}
          onPress={() => setSelectedChip('week')}
        />
      </View>

      <Text style={styles.sectionTitle}>TextField</Text>
      <Card style={styles.formCard}>
        <TextField
          label="Steps"
          leftIcon="footsteps-outline"
          value={textValue}
          onChangeText={setTextValue}
          keyboardType="numeric"
          hint="Enter total steps walked"
        />
        <TextField
          label="Water (ml)"
          leftIcon="water-outline"
          value="-10"
          error="Water intake must be 0 or greater"
          keyboardType="numeric"
        />
      </Card>

      <Text style={styles.sectionTitle}>EmptyState</Text>
      <Card>
        <EmptyState
          icon="document-text-outline"
          title="No Records Found"
          message="Start logging your daily steps, calories, and water intake."
          actionLabel="Add First Record"
          onAction={() => {}}
        />
      </Card>

      <ConfirmDialog
        visible={dialogVisible}
        title="Delete Record"
        message="Are you sure you want to delete this health record? This action cannot be undone."
        onCancel={() => setDialogVisible(false)}
        onConfirm={() => setDialogVisible(false)}
      />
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
  sectionTitle: {
    ...typography.title,
    marginTop: spacing.sm,
  },
  cardHeading: {
    ...typography.label,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  flexItem: {
    flex: 1,
  },
  formCard: {
    gap: spacing.md,
  },
});
