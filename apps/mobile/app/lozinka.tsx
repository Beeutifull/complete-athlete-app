import { Banner, Button, Input, Text, TopNav } from '@complete-athlete/ui';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError } from '../src/api/client';
import { auth } from '../src/api/endpoints';

/** E4 — old, then new. On success the other devices sign out; this one stays. */
export default function PasswordRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [touched, setTouched] = useState(false);

  const tooShort = next.length > 0 && next.length < 12;
  const mismatch = again.length > 0 && again !== next;
  const valid = current.length > 0 && next.length >= 12 && again === next;

  const change = useMutation({
    mutationFn: () => auth.changePassword({ currentPassword: current, newPassword: next }),
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('me.password')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text variant="title" className="text-center">
          {t('password.heading')}
        </Text>
        <Text variant="bodySm" className="text-center">
          {t('password.intro')}
        </Text>

        {change.isSuccess ? (
          <>
            <Banner tone="info" title={t('password.changed')} detail={t('password.othersOut')} />
            <Button label={t('common.back')} onPress={() => router.back()} />
          </>
        ) : (
          <>
            <Input
              label={t('password.current')}
              secure
              value={current}
              onChangeText={setCurrent}
              autoCapitalize="none"
            />
            <Input
              label={t('password.new')}
              secure
              value={next}
              onChangeText={setNext}
              autoCapitalize="none"
              hint={t('password.min')}
              {...(touched && tooShort ? { error: t('password.min') } : {})}
            />
            <Input
              label={t('password.repeat')}
              secure
              value={again}
              onChangeText={setAgain}
              autoCapitalize="none"
              placeholder={t('password.repeatPlaceholder')}
              {...(touched && mismatch ? { error: t('password.mismatch') } : {})}
            />
            {change.isError ? (
              <Banner
                tone="danger"
                title={
                  change.error instanceof ApiError && change.error.status === 401
                    ? t('password.wrongCurrent')
                    : t('password.failed')
                }
              />
            ) : null}
            <Button
              label={t('password.change')}
              icon="forward"
              loading={change.isPending}
              onPress={() => {
                setTouched(true);
                if (valid) change.mutate();
              }}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}
