import { Button, ImageHero, Input, Text } from '@complete-athlete/ui';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth } from '../../src/api/endpoints';
import { screenImage } from '../../src/images';

/**
 * A4 — forgotten password. The answer is the same whether the account exists or not, so nobody
 * can test another person's email through this screen; the copy says so out loud.
 */
export default function ForgotRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const send = useMutation({ mutationFn: () => auth.forgot({ email: email.trim() }) });
  const valid = /.+@.+\..+/.test(email.trim());

  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      keyboardShouldPersistTaps="handled"
      bounces={false}
    >
      <ImageHero
        source={screenImage('signin')}
        height={300}
        insetTop={insets.top}
        title={send.isSuccess ? t('forgot.sentTitle') : t('forgot.title')}
        titleSize="title"
        meta={send.isSuccess ? '' : t('forgot.intro')}
        onBack={() => router.back()}
        scrim={1}
      />
      <View className="gap-4 px-gutter pt-4">
        {send.isSuccess ? (
          <>
            <View className="gap-1 rounded-xl bg-success-soft px-4 py-3.5">
              <Text variant="label">{t('forgot.valid')}</Text>
              <Text variant="bodySm">{t('forgot.sameAnswer')}</Text>
            </View>
            <Button
              label={t('forgot.backToSignIn')}
              variant="secondary"
              onPress={() => router.replace('/ulaz/prijava')}
            />
          </>
        ) : (
          <>
            <Input
              label={t('forgot.email')}
              icon="mail"
              placeholder="ime@primer.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={setEmail}
            />
            <Button
              label={t('forgot.send')}
              icon="forward"
              disabled={!valid}
              loading={send.isPending}
              onPress={() => send.mutate()}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}
