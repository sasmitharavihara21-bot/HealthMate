import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { Toast } from '@/core/components';
import { initDatabase } from '@/core/db/database';
import { colors, fontFamily } from '@/core/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    let active = true;
    initDatabase()
      .then(() => {
        if (active) {
          setDbReady(true);
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to initialize database:', error);
        if (active) {
          setDbReady(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (!fontsLoaded || !dbReady) {
    return null;
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="preview"
          options={{
            headerShown: true,
            title: 'Components Preview',
            headerStyle: { backgroundColor: colors.surface },
            headerTitleStyle: { color: colors.ink, fontFamily: fontFamily.bold },
            headerTintColor: colors.water,
          }}
        />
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
    </>
  );
}
