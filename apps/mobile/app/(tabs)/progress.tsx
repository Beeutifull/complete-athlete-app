import { Text } from '@complete-athlete/ui';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProgressScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-bg px-gutter" style={{ paddingTop: insets.top + 16 }}>
      <Text variant="title">{t('nav.progress')}</Text>
    </View>
  );
}
