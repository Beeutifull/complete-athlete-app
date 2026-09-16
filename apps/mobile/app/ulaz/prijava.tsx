import { Banner, Button, Input, Text } from '@complete-athlete/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError } from '../../src/api/client';
import { useSession } from '../../src/auth/session';

/**
 * Sign in, or make an account. One screen for both: this app has exactly one user, and a separate
 * registration screen would be a second form asking for the same two things.
 */
export default function SignInScreen() {
  const { t } = useTranslation();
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
      // Also to the Metro console: a failure that only exists on the phone is a failure nobody can read.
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
        contentContainerStyle={{ paddingTop: insets.top + 48, paddingBottom: 32 }}
        className="px-gutter"
        keyboardShouldPersistTaps="handled"
      >
        <Text variant="caption">Complete Athlete</Text>
        <Text variant="title" className="mt-1">
          {mode === 'in' ? 'Prijavi se' : 'Napravi nalog'}
        </Text>
        <Text variant="bodySm" className="mt-2">
          Plan koji se menja prema tome kako treniraš. Bezbednost kolena prvo, bez ocena.
        </Text>

        <View className="mt-8 gap-4">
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
        </View>

        <Text variant="caption" className="mt-10 normal-case">
          {t('common.loading') === '' ? '' : ''}
          Aplikacija ne procenjuje uzrok bola i ne zamenjuje lekara.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
