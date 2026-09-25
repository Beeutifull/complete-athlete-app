import { Banner, Button, Input, SectionHeader, Sheet, Text, TopNav } from '@complete-athlete/ui';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError } from '../src/api/client';
import { athletes, auth } from '../src/api/endpoints';
import { useSession } from '../src/auth/session';

/**
 * E5 — your data is yours: the whole file as one JSON, and account deletion. Deletion asks for
 * the password again and says what goes before it goes; the server removes everything the
 * account owns and the app signs out on the spot.
 */
export default function ExportRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId, signOut } = useSession();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState(false);

  const share = useMutation({
    mutationFn: async () => {
      if (!athleteId) throw new Error('no athlete');
      const doc = await athletes.export(athleteId);
      await Share.share({ title: t('pain.exportTitle'), message: JSON.stringify(doc, null, 2) });
    },
  });

  const remove = useMutation({
    mutationFn: () => auth.deleteAccount(password),
    onSuccess: async () => {
      setConfirm(false);
      await signOut();
      router.replace('/ulaz');
    },
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('me.exportDelete')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 16 }}
        keyboardShouldPersistTaps="handled"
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
        <Input
          label={t('export.confirmPassword')}
          secure
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          autoComplete="current-password"
        />
        {remove.isError ? (
          <Banner
            tone="danger"
            title={
              remove.error instanceof ApiError && remove.error.status === 401
                ? t('password.wrongCurrent')
                : t('export.deleteFailed')
            }
          />
        ) : null}
        <Pressable
          accessibilityRole="button"
          disabled={password.length === 0}
          onPress={() => setConfirm(true)}
          className={`h-control items-center justify-center rounded-control ${password.length === 0 ? 'opacity-40' : 'active:opacity-80'}`}
        >
          <Text variant="label" style={{ color: '#EF4444' }}>
            {t('export.deleteButton')}
          </Text>
        </Pressable>
      </ScrollView>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title={t('export.confirmTitle')}>
        <View className="gap-3">
          <Text variant="bodySm" className="text-center">
            {t('export.confirmBody')}
          </Text>
          <Button
            label={t('export.keepAccount')}
            icon="forward"
            onPress={() => setConfirm(false)}
          />
          <Button
            label={t('export.deleteForever')}
            variant="danger"
            loading={remove.isPending}
            onPress={() => remove.mutate()}
          />
        </View>
      </Sheet>
    </View>
  );
}
