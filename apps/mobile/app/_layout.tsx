import {
  useFonts,
  WorkSans_400Regular,
  WorkSans_500Medium,
  WorkSans_600SemiBold,
  WorkSans_700Bold,
  WorkSans_800ExtraBold,
} from '@expo-google-fonts/work-sans';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colorScheme, useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { useColorScheme as useSystemScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '@complete-athlete/ui/global.css';
import '../src/i18n';

/**
 * History only grows and the engine lives on the server, so the app caches rather than computes.
 * A minute of staleness is fine for everything except the day itself, which refetches on focus.
 */
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 2 } },
});

export default function RootLayout() {
  const system = useSystemScheme();
  const { colorScheme: active } = useColorScheme();

  // The theme follows the phone until the athlete overrides it in settings (COM screens E3).
  useEffect(() => {
    colorScheme.set(system === 'light' ? 'light' : 'dark');
  }, [system]);

  const [fontsLoaded] = useFonts({
    WorkSans_400Regular,
    WorkSans_500Medium,
    WorkSans_600SemiBold,
    WorkSans_700Bold,
    WorkSans_800ExtraBold,
  });

  // Nothing renders in a fallback face first: a swap would move every number on the screen.
  if (!fontsLoaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar style={active === 'dark' ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
