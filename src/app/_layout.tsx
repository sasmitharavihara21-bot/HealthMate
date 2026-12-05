import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { EmptyState, ErrorBoundary, Toast } from '@/core/components';
import { initDatabase } from '@/core/db/database';
import { colors, fontFamily, spacing } from '@/core/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const runInit = useCallback(() => {
    let active = true;
    initDatabase()
      .then(() => {
        if (active) {
          setDbReady(true);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          const message =
            error instanceof Error ? error.message : 'Unable to initialize local database.';
          setDbError(message);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => runInit(), [runInit]);

  const handleRetry = useCallback(() => {
    setDbError(null);
    setDbReady(false);
    runInit();
  }, [runInit]);

  if (!fontsLoaded) {
    return null;
  }

  if (dbError) {
    return (
      <View style={styles.centered}>
        <EmptyState
          icon="server-outline"
          title="Database unavailable"
          message={dbError}
          actionLabel="Retry"
          onAction={handleRetry}
        />
      </View>
    );
  }

  if (!dbReady) {
    return (
      <View style={styles.centered} accessibilityLabel="Initializing application">
        <ActivityIndicator size="large" color={colors.water} />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="records/[id]"
          options={{
            headerShown: true,
            title: 'Edit Record',
            headerStyle: { backgroundColor: colors.surface },
            headerTitleStyle: { color: colors.ink, fontFamily: fontFamily.bold },
            headerTintColor: colors.water,
          }}
        />
      </Stack>
      <Toast />
    </ErrorBoundary>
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
});
