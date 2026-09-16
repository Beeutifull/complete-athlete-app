import {
  useFonts,
  WorkSans_400Regular,
  WorkSans_500Medium,
  WorkSans_600SemiBold,
  WorkSans_700Bold,
  WorkSans_800ExtraBold,
} from '@expo-google-fonts/work-sans';
import '@complete-athlete/ui/global.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colorScheme, useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { useColorScheme as useSystemScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../src/i18n';
import { SessionProvider, useSession } from '../src/auth/session';

/**
 * History only grows and the engine lives on the server, so the app caches rather than computes.
 * Retries are kept low: in a gym a request that fails usually fails because there is no signal,
 * and five attempts only delay telling the athlete that.
 */
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

/** Sends the athlete to the sign-in screen, or away from it once signed in. */
function Gate() {
  const { status } = useSession();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;
    const inEntry = segments[0] === 'ulaz';
    if (status === 'signedOut' && !inEntry) router.replace('/ulaz/prijava');
    if (status === 'signedIn' && inEntry) router.replace('/');
  }, [status, segments, router]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  const system = useSystemScheme();
  const { colorScheme: active } = useColorScheme();

  // The theme follows the phone until the athlete overrides it in settings.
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
  if (!fontsLoaded) return <View className="flex-1 bg-bg" />;

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar style={active === 'dark' ? 'light' : 'dark'} />
        <SessionProvider>
          <Gate />
        </SessionProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
