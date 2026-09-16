import {
  useFonts,
  WorkSans_400Regular,
  WorkSans_500Medium,
  WorkSans_600SemiBold,
  WorkSans_700Bold,
  WorkSans_800ExtraBold,
} from '@expo-google-fonts/work-sans';
import '@complete-athlete/ui/global.css';
import { UiLabelsProvider } from '@complete-athlete/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colorScheme, useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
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

/** The design system carries no copy; the app feeds it the words for the language in use. */
function Labelled({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <UiLabelsProvider
      labels={{
        painButton: t('ui.painButton'),
        set: t('ui.set'),
        reps: t('ui.reps'),
        perSide: t('ui.perSide'),
        logSet: t('ui.logSet'),
        rest: t('ui.rest'),
        step: t('ui.step'),
        perHand: t('ui.perHand'),
        plan: t('ui.plan'),
        bodyweight: t('ui.bodyweight'),
        rpeTarget: t('ui.rpeTarget'),
        halfStep: t('ui.halfStep'),
        showPassword: t('ui.showPassword'),
        hidePassword: t('ui.hidePassword'),
        close: t('ui.close'),
        back: t('ui.back'),
        of: t('ui.of'),
        skip: t('ui.skip'),
      }}
    >
      {children}
    </UiLabelsProvider>
  );
}

export default function RootLayout() {
  const { colorScheme: active } = useColorScheme();

  /**
   * Dark, whatever the phone says.
   *
   * This is a product decision, not a default: the app is read in a gym at six in the morning and
   * between sets under bad light, and the design it comes from is dark throughout. The light
   * palette exists — the design system documents every component in both — but it is there for the
   * day someone asks for it in settings, not for whoever happens to have the phone on light.
   */
  useEffect(() => {
    colorScheme.set('dark');
  }, []);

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
          <Labelled>
            <Gate />
          </Labelled>
        </SessionProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
