import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Banner } from '../../src/components/ui/banner';
import { Button } from '../../src/components/ui/button';
import { Text } from '../../src/components/ui/text';

/** Danas — still a shell: the real screen arrives with `GET /athletes/:id/workouts/today`. */
export default function TodayScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 32 }}
        className="px-gutter"
      >
        <Text variant="caption">Sreda · 16. septembar</Text>
        <Text variant="title" className="mt-1">
          {t('today.week', { index: 4 })}
        </Text>

        <View className="mt-6 gap-3">
          <Banner
            tone="warning"
            title="Koleno levo — od utorka"
            detail="Prošao, slabiji, isti ili gori?"
            action={{ label: 'Odgovori', onPress: () => {} }}
          />
          <Banner
            tone="info"
            title="Gate za skok traži procenu fizioterapeuta"
            detail="Tvoji rezultati iz sale su spremni da ih poneseš."
          />
        </View>

        <View className="mt-8">
          <Button label={t('today.startWorkout')} icon="arrow-right" />
        </View>
      </ScrollView>
    </View>
  );
}
