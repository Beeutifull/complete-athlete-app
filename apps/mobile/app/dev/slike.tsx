import { Button, ImageHero, Text } from '@complete-athlete/ui';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type ScreenImage, screenImage } from '../../src/images';

/**
 * A contact sheet for the eight screen photographs, on the phone, under the real scrim.
 *
 * Development only — there is no way to reach it from the app; it is opened by deep link
 * (`exp://…/--/dev/slike`) to judge a photograph where it will actually be judged: on an OLED
 * screen, behind white type, with the status bar over its top edge. The desktop preview that
 * approximated this got the scrim curve wrong, which is the whole reason this exists.
 *
 * One page per photograph, paged vertically, each the full height of the window so it is exactly
 * what a hero screen would be.
 */
const SHEET: { image: ScreenImage; file: string; eyebrow: string; title: string; meta: string }[] =
  [
    {
      image: 'welcome',
      file: 'ui-welcome',
      eyebrow: 'Prvi ekran',
      title: 'Dobrodošlica',
      meta: 'Počni tamo gde jesi',
    },
    {
      image: 'signin',
      file: 'ui-signin',
      eyebrow: 'Ulaz',
      title: 'Prijava',
      meta: 'Nastavi gde si stao',
    },
    {
      image: 'assessment',
      file: 'ui-assessment',
      eyebrow: 'Procena',
      title: 'Početak procene',
      meta: '17 pitanja · 6 minuta',
    },
    {
      image: 'planReady',
      file: 'ui-plan-ready',
      eyebrow: 'Posle procene',
      title: 'Plan je spreman',
      meta: 'Prvih šest nedelja',
    },
    {
      image: 'restDay',
      file: 'ui-rest-day',
      eyebrow: 'Četvrtak · 17. septembar',
      title: 'Dan odmora',
      meta: 'Danas nema treninga',
    },
    {
      image: 'planDone',
      file: 'ui-plan-done',
      eyebrow: 'Kraj makrociklusa',
      title: 'Plan završen',
      meta: '12 nedelja · 34 treninga',
    },
    {
      image: 'gates',
      file: 'ui-gates',
      eyebrow: 'Spremnost',
      title: 'Kapije i spremnost',
      meta: 'Šta je otključano',
    },
    {
      image: 'emptyHistory',
      file: 'ui-empty-history',
      eyebrow: 'Istorija',
      title: 'Prazna istorija',
      meta: 'Još nema treninga',
    },
  ];

export default function ScreenImagesSheet() {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // `?i=3` opens on the fourth page, so a screenshot script can walk the sheet without scrolling.
  const { i } = useLocalSearchParams<{ i?: string }>();
  const start = Math.min(SHEET.length - 1, Math.max(0, Number(i ?? 0) || 0));

  return (
    <ScrollView
      key={start}
      pagingEnabled
      showsVerticalScrollIndicator={false}
      className="flex-1 bg-bg"
      contentOffset={{ x: 0, y: start * height }}
    >
      {SHEET.map((s, i) => (
        <View key={s.image} style={{ height }}>
          <ImageHero
            source={screenImage(s.image)}
            height={height}
            insetTop={insets.top}
            eyebrow={s.eyebrow}
            eyebrowAs="plain"
            title={s.title}
            meta={s.meta}
            onBack={() => {}}
          >
            <Button label="Dalje" icon="forward" onPress={() => {}} />
          </ImageHero>
          {/* Which file this is, so a screenshot names itself. */}
          <View
            pointerEvents="none"
            style={{ position: 'absolute', alignSelf: 'center', top: insets.top + 18 }}
            className="rounded-sm bg-bg/70 px-2 py-1"
          >
            <Text variant="caption" className="normal-case">
              {i + 1}/{SHEET.length} · {s.file}.jpg
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
