import { Button, EmptyState, Text } from '@complete-athlete/ui';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../src/auth/session';

/** The first call after a cold start failed and it was not the token: say so, offer a retry, keep the session. */
export default function ErrorRoute() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { retry, lastError, signOut } = useSession();
  return (
    <View
      className="flex-1 justify-center gap-4 bg-bg px-gutter"
      style={{ paddingTop: insets.top }}
    >
      <EmptyState icon="blocked" title={t('today.noServer')} detail={t('error.detail')} />
      {lastError ? (
        <Text variant="caption" className="text-center">
          {lastError}
        </Text>
      ) : null}
      <Button label={t('today.retry')} icon="repeat" onPress={() => void retry()} />
      <Button label={t('settings.logout')} variant="secondary" onPress={() => void signOut()} />
    </View>
  );
}
