import { Banner, Button, ImageHero, Input, Text } from '@complete-athlete/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError } from '../../src/api/client';
import { useSession } from '../../src/auth/session';
import { screenImage } from '../../src/images';

/**
 * The way in. One screen for signing in and signing up, because this app has one user and a second
 * form asking for the same two things would be a screen that exists to be counted.
 *
 * Built the way the kit builds its sign-in and the way every other hero screen here is built: the
 * photograph owns the top 370 pt with the mark and the name centred on it, and the form sits below
 * on the flat background. Nothing sits *on* the photo except the name — the fields never compete
 * with a rack behind them, which is what happened when the photo ran the full height.
 *
 * The hero reuses `ImageHero`, so the scrim curve, the white title and the safe zone are the same
 * ones the session and Danas use. The photo is the shared entry photograph (`ui-signin`) — the
 * forgot-password and new-password screens keep the same room.
 */
const STRENGTH_SLOTS = ['length', 'digit', 'capital', 'symbol'] as const;

/** Four bars: length past 12, a digit, a capital, a symbol. Twelve characters is the floor, not the ceiling. */
function strength(pw: string): number {
  let n = 0;
  if (pw.length >= 12) n += 1;
  if (/\d/.test(pw)) n += 1;
  if (/[A-ZČĆŽŠĐ]/.test(pw)) n += 1;
  if (/[^A-Za-z0-9ČĆŽŠĐčćžšđ]/.test(pw)) n += 1;
  return n;
}

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, register } = useSession();
  const router = useRouter();

  const { mode: initialMode } = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<'in' | 'up'>(initialMode === 'up' ? 'up' : 'in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await (mode === 'in' ? signIn(email.trim(), password) : register(email.trim(), password));
    } catch (e) {
      console.error('[prijava]', e);
      // The real message, not a polite one: a generic sentence here hides the only clue there is.
      setError(
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? `${e.name}: ${e.message}`
            : String(e),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-bg"
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <ImageHero
          source={screenImage('signin')}
          height={370}
          insetTop={insets.top}
          mark
          titleSize="title"
          title={mode === 'in' ? 'Prijava' : 'Nov nalog'}
          meta="Plan koji se menja prema tome kako treniraš."
          scrim={1}
        />

        <View className="gap-4 px-gutter pt-2">
          <Input
            label="Email adresa"
            icon="mail"
            placeholder="ime@primer.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <Input
            label="Lozinka"
            icon="password"
            secure
            autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
            value={password}
            onChangeText={setPassword}
            {...(mode === 'up' ? { hint: 'Jačina: dovoljna kad su četiri crtice pune.' } : {})}
          />
          {mode === 'up' ? (
            <View className="flex-row gap-1.5">
              {STRENGTH_SLOTS.map((slot, i) => (
                <View
                  key={slot}
                  className={`h-1 flex-1 rounded-pill ${i < strength(password) ? 'bg-accent' : 'bg-raised'}`}
                />
              ))}
            </View>
          ) : null}

          {error ? <Banner tone="danger" title={error} /> : null}

          <Button
            label={mode === 'in' ? 'Prijavi se' : 'Napravi nalog'}
            icon="forward"
            loading={busy}
            disabled={email.length === 0 || password.length === 0}
            onPress={() => void submit()}
          />

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode((m) => (m === 'in' ? 'up' : 'in'));
              setError(null);
            }}
            className="items-center py-2"
          >
            <Text variant="bodySm" className="text-accent">
              {mode === 'in' ? 'Nemam nalog — napravi ga' : 'Imam nalog — prijavi se'}
            </Text>
          </Pressable>

          {mode === 'in' ? (
            <Pressable
              accessibilityRole="button"
              className="items-center py-1"
              onPress={() => router.push('/ulaz/zaboravljena')}
            >
              <Text variant="bodySm" className="text-accent">
                Zaboravio sam lozinku
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View className="flex-1" />

        <Text variant="caption" className="mt-6 px-gutter text-center">
          Aplikacija ne procenjuje uzrok bola i ne zamenjuje lekara.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
