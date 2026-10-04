import { Text } from '@complete-athlete/ui';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useAssessmentDraft } from '../../src/assessment/draft';
import { FULL_DRAFT } from '../../src/assessment/fixtures';

/** Dev: puni nacrt procene fixture-om i otvara zadati korak — dev/nacrt?na=rezultat. */
export default function DevDraft() {
  const { na } = useLocalSearchParams<{ na?: string }>();
  const { patch, ready } = useAssessmentDraft();
  const router = useRouter();
  useEffect(() => {
    if (!ready) return;
    patch(FULL_DRAFT);
    const t = setTimeout(
      () => router.replace(`/podesavanje/procena/${na ?? 'rezultat'}` as Href),
      300,
    );
    return () => clearTimeout(t);
  }, [ready, patch, router, na]);
  return (
    <View className="flex-1 items-center justify-center bg-bg">
      <Text variant="bodySm">Nacrt…</Text>
    </View>
  );
}
