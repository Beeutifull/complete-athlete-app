import { Text } from '@complete-athlete/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { tokenStorageError } from '../../src/api/client';
import { useSession } from '../../src/auth/session';

/** Dev: prijava dubokim linkom — dev/prijava?email=…&password=… — pa na Danas. */
export default function DevSignIn() {
  const { email, password } = useLocalSearchParams<{ email?: string; password?: string }>();
  const { signIn } = useSession();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!email || !password) return;
    signIn(email, password)
      .then(() => router.replace('/'))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, [email, password, signIn, router]);
  return (
    <View className="flex-1 items-center justify-center bg-bg px-gutter">
      <Text variant="bodySm">{error ?? 'Prijava…'}</Text>
      <Text variant="caption">{`keychain: ${tokenStorageError ?? 'ok'}`}</Text>
    </View>
  );
}
