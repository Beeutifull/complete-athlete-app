import {
  useFonts,
  WorkSans_400Regular,
  WorkSans_500Medium,
  WorkSans_600SemiBold,
  WorkSans_700Bold,
  WorkSans_800ExtraBold,
} from '@expo-google-fonts/work-sans';
import '@complete-athlete/ui/global.css';
import { DEFAULT_LABELS, UiLabelsProvider } from '@complete-athlete/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colorScheme, useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Appearance, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../src/i18n';
import { AssessmentDraftProvider } from '../src/assessment/draft';
import { SessionProvider, useSession } from '../src/auth/session';
import { captureConsole } from '../src/lib/devlog';
import { SettingsProvider } from '../src/settings';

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
  const { status, athleteId } = useSession();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;
    const inEntry = segments[0] === 'ulaz';
    // `dev/` holds contact sheets reached only by deep link; they need no session.
    const inDev = segments[0] === 'dev';
    if (status === 'signedOut' && !inEntry && !inDev) router.replace('/ulaz');
    if (status === 'error' && segments[0] !== 'greska' && !inDev) router.replace('/greska');
    if (status === 'signedIn' && inEntry) router.replace('/');
    // Signed in but no athlete yet: the profile (B1) comes before anything else can be shown.
    const inSetup = segments[0] === 'podesavanje';
    if (status === 'signedIn' && athleteId === null && !inSetup && !inDev) {
      router.replace('/podesavanje/profil');
    }
  }, [status, athleteId, segments, router]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

/** The design system carries no copy; the app feeds it the words for the language in use. */
function Labelled({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <UiLabelsProvider
      // Every word the design system says, from the app's language file; a missing key keeps the Serbian default.
      labels={Object.fromEntries(
        (Object.keys(DEFAULT_LABELS) as (keyof typeof DEFAULT_LABELS)[]).map((k) => [
          k,
          t(`ui.${k}`, { defaultValue: DEFAULT_LABELS[k] }),
        ]),
      )}
    >
      {children}
    </UiLabelsProvider>
  );
}

// Dark before the first frame, not in an effect after it: an effect paints one light frame first.
// Both the native appearance and NativeWind's class are set, because NativeWind follows a system
// appearance change even after a manual `set` — the app went light when the Mac did at sunrise.
Appearance.setColorScheme('dark');
colorScheme.set('dark');
captureConsole();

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
          <AssessmentDraftProvider>
            <SettingsProvider>
              <Labelled>
                <Gate />
              </Labelled>
            </SettingsProvider>
          </AssessmentDraftProvider>
        </SessionProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
