import { Button, ImageHero, Input, Text } from '@complete-athlete/ui';
import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError } from '../../src/api/client';
import { auth } from '../../src/api/endpoints';
import { screenImage } from '../../src/images';

/**
 * A5 — the new password, reached from the link in the email (`token` in the URL). An expired or
 * already used link gets one message for both cases and a way to ask for a new one.
 */
export default function ResetRoute() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [touched, setTouched] = useState(false);
  const reset = useMutation({
    mutationFn: () => auth.reset({ token: token ?? '', newPassword: password }),
  });
  const invalid =
    !token ||
    (reset.isError &&
      reset.error instanceof ApiError &&
      (reset.error.status === 400 || reset.error.status === 401 || reset.error.status === 404));
  const valid = password.length >= 12 && again === password;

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
        title={
          invalid
            ? t('reset.expiredTitle')
            : reset.isSuccess
              ? t('reset.doneTitle')
              : t('reset.title')
        }
        titleSize="title"
        meta={invalid || reset.isSuccess ? '' : t('reset.intro')}
        onBack={() => router.replace('/ulaz/prijava')}
        scrim={1}
      />
      <View className="gap-4 px-gutter pt-4">
        {invalid ? (
          <>
            <View className="gap-1 rounded-xl bg-surface px-4 py-3.5">
              <Text variant="label">{t('reset.expiredLabel')}</Text>
              <Text variant="bodySm">{t('reset.expiredBody')}</Text>
            </View>
            <Button
              label={t('reset.requestNew')}
              icon="forward"
              onPress={() => router.replace('/ulaz/zaboravljena')}
            />
            <Button
              label={t('forgot.backToSignIn')}
              variant="secondary"
              onPress={() => router.replace('/ulaz/prijava')}
            />
          </>
        ) : reset.isSuccess ? (
          <>
            <Text variant="bodySm" className="text-center">
              {t('reset.doneBody')}
            </Text>
            <Button
              label={t('forgot.backToSignIn')}
              icon="forward"
              onPress={() => router.replace('/ulaz/prijava')}
            />
          </>
        ) : (
          <>
            <Input
              label={t('password.new')}
              secure
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              autoComplete="new-password"
              hint={t('password.min')}
              {...(touched && password.length < 12 ? { error: t('password.min') } : {})}
            />
            <Input
              label={t('reset.repeat')}
              secure
              value={again}
              onChangeText={setAgain}
              autoCapitalize="none"
              placeholder={t('password.repeatPlaceholder')}
              {...(touched && again !== password ? { error: t('password.mismatch') } : {})}
            />
            <Button
              label={t('reset.set')}
              icon="forward"
              loading={reset.isPending}
              onPress={() => {
                setTouched(true);
                if (valid) reset.mutate();
              }}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}
