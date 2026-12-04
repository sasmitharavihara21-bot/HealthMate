import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors, fontFamily } from '@/core/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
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
      </Stack>
    </>
  );
}
