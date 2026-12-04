import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/core/theme/tokens';

export function AddRecordScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Record</Text>
      <Text style={styles.subtitle}>Log steps, calories, and water intake.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
  },
});
