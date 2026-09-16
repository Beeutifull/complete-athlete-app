import { Banner, Button, Input, Mark, Text } from '@complete-athlete/ui';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError } from '../../src/api/client';
import { useSession } from '../../src/auth/session';

/**
 * The way in. One screen for signing in and signing up, because this app has one user and a second
 * form asking for the same two things would be a screen that exists to be counted.
 *
 * The composition carries it, not the fields: a mark, a line that says what the app is for, and the
 * form sitting on a raised surface. A form floating on the ground is what a form looks like when
 * nobody decided anything.
 */
export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, register } = useSession();

  const [mode, setMode] = useState<'in' | 'up'>('in');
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
        contentContainerStyle={{ paddingTop: insets.top + 56, paddingBottom: 40, flexGrow: 1 }}
        className="px-gutter"
        keyboardShouldPersistTaps="handled"
      >
        {/* The hero: a mark, the app's name set large, and what it is in one line. */}
        <View className="gap-5">
          <Mark size={56} />
          <View className="gap-2">
            <Text variant="display" className="leading-[44px]">
              Complete{'\n'}Athlete
            </Text>
            <Text variant="body" className="max-w-[30ch] text-muted">
              Plan koji se menja prema tome kako treniraš. Koleno prvo, bez ocena.
            </Text>
          </View>
        </View>

        {/* The form sits on a raised surface, so it reads as one object on the ground. */}
        <View className="mt-10 gap-4 rounded-xl bg-surface p-4">
          <Text variant="caption">{mode === 'in' ? 'Prijava' : 'Nov nalog'}</Text>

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
            {...(mode === 'up' ? { hint: 'Najmanje 12 znakova.' } : {})}
          />

          {error ? <Banner tone="danger" title={error} /> : null}

          <Button
            label={mode === 'in' ? 'Prijavi se' : 'Napravi nalog'}
            icon="forward"
            loading={busy}
            disabled={email.length === 0 || password.length === 0}
            onPress={() => void submit()}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setMode((m) => (m === 'in' ? 'up' : 'in'));
            setError(null);
          }}
          className="mt-5 items-center py-2"
        >
          <Text variant="bodySm" className="text-accent">
            {mode === 'in' ? 'Nemam nalog — napravi ga' : 'Imam nalog — prijavi se'}
          </Text>
        </Pressable>

        <View className="flex-1" />

        <Text variant="caption" className="mt-10 text-center normal-case">
          Aplikacija ne procenjuje uzrok bola i ne zamenjuje lekara.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
