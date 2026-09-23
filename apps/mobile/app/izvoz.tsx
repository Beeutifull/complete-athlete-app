import { Banner, Button, SectionHeader, Text, TopNav } from '@complete-athlete/ui';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { athletes } from '../src/api/endpoints';
import { useSession } from '../src/auth/session';

/**
 * E5 — your data is yours: the whole file as one JSON, and account deletion. Deletion has no
 * route on the server yet, so the screen says what it will do and that it is not wired — it does
 * not pretend with a button that leads nowhere.
 */
export default function ExportRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId } = useSession();

  const share = useMutation({
    mutationFn: async () => {
      if (!athleteId) throw new Error('no athlete');
      const doc = await athletes.export(athleteId);
      await Share.share({ title: t('pain.exportTitle'), message: JSON.stringify(doc, null, 2) });
    },
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('me.exportDelete')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 16 }}
      >
        <View className="gap-2 rounded-xl bg-surface p-4">
          <Text variant="subheading">{t('export.title')}</Text>
          <Text variant="bodySm">{t('export.body')}</Text>
        </View>
        <Button
          label={t('export.download')}
          icon="export"
          variant="secondary"
          loading={share.isPending}
          onPress={() => share.mutate()}
        />
        {share.isError ? <Banner tone="danger" title={t('export.failed')} /> : null}

        <SectionHeader title={t('export.deleteTitle')} meta={t('export.permanent')} />
        <Banner tone="danger" title={t('export.deleteBanner')} detail={t('export.deleteDetail')} />
        <Text variant="caption">{t('export.deleteSoon')}</Text>
      </ScrollView>
    </View>
  );
}
