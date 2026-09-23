import { Button, Mark, Text } from '@complete-athlete/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { screenImage } from '../../src/images';

/**
 * A1 — the first screen a stranger sees: one photograph over the whole screen, the mark, one
 * sentence on what the app does and one on what it refuses to do. Two ways in.
 */
export default function WelcomeRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-bg">
      <Image
        source={screenImage('welcome')}
        resizeMode="cover"
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
      />
      <Svg
        width="100%"
        height="100%"
        style={{ position: 'absolute', top: 0, left: 0 }}
        pointerEvents="none"
      >
        <Defs>
          <LinearGradient id="welcome-scrim" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.3" stopColor="#111214" stopOpacity={0} />
            <Stop offset="0.8" stopColor="#111214" stopOpacity={0.96} />
            <Stop offset="1" stopColor="#111214" stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#welcome-scrim)" />
      </Svg>
      <View
        className="flex-1 items-center justify-end gap-3 px-6"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <Mark size={44} />
        <Text variant="title" className="text-center" style={{ color: '#FFFFFF' }}>
          {t('welcome.title')}
        </Text>
        <Text variant="bodySm" className="text-center" style={{ color: 'rgba(255,255,255,0.82)' }}>
          {t('welcome.subtitle')}
        </Text>
        <View className="h-3" />
        <Button
          label={t('welcome.createAccount')}
          icon="forward"
          onPress={() => router.push({ pathname: '/ulaz/prijava', params: { mode: 'up' } })}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/ulaz/prijava')}
          className="h-10 items-center justify-center active:opacity-70"
        >
          <Text variant="label" className="text-accent">
            {t('welcome.haveAccount')}
          </Text>
        </Pressable>
        <Text variant="caption" className="text-center">
          {t('welcome.disclaimer')}
        </Text>
      </View>
    </View>
  );
}
