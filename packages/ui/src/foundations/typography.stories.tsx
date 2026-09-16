import type { Meta, StoryObj } from '@storybook/react';
import { ScrollView, View } from 'react-native';
import { Text, type TextVariant } from '../text';

/**
 * Work Sans, the kit's primary typeface. React Native has no synthetic weights, so every weight is
 * a separate file and `font-bold` means "the Bold file", not "Regular made heavier".
 *
 * Sizes are measured off the kit's screens: the question on an assessment step sits at 28,
 * an option label at 17, a button label at 17, the step chip at 13.
 */
const ROLES: { variant: TextVariant; size: string; use: string; sample: string }[] = [
  {
    variant: 'readout',
    size: '64 / ExtraBold',
    use: 'Kilogrami i ponavljanja u sali',
    sample: '82,5',
  },
  {
    variant: 'display',
    size: '40 / ExtraBold',
    use: 'Rezultat, jedan broj na ekranu',
    sample: 'Napredak',
  },
  { variant: 'title', size: '32 / Bold', use: 'Naslov ekrana', sample: 'Nedelja 4' },
  {
    variant: 'heading',
    size: '28 / Bold',
    use: 'Pitanje u proceni, naslov sekcije',
    sample: 'Gde te boli?',
  },
  {
    variant: 'subheading',
    size: '20 / SemiBold',
    use: 'Naziv vežbe u listi',
    sample: 'Zadnji čučanj',
  },
  {
    variant: 'body',
    size: '17 / Regular',
    use: 'Tekst, natpis opcije, natpis dugmeta',
    sample: 'Skraćujemo opseg na deo bez bola.',
  },
  {
    variant: 'bodySm',
    size: '15 / Regular',
    use: 'Propratni tekst, razlog odluke',
    sample: 'Sve serije na RPE ≤ 7 — dižemo 2,5 kg.',
  },
  { variant: 'label', size: '13 / SemiBold', use: 'Natpis polja, korak', sample: 'Telesna masa' },
  {
    variant: 'caption',
    size: '11 / Medium · verzal',
    use: 'Nadnaslov, jedinica, datum',
    sample: 'Sreda · 16. septembar',
  },
];

function Scale() {
  return (
    <ScrollView contentContainerStyle={{ gap: 28, paddingBottom: 48 }}>
      {ROLES.map((r) => (
        <View key={r.variant} className="gap-1 border-b border-line pb-5">
          <View className="flex-row items-baseline justify-between">
            <Text variant="caption">{r.variant}</Text>
            <Text variant="caption" className="normal-case">
              {r.size}
            </Text>
          </View>
          <Text variant={r.variant}>{r.sample}</Text>
          <Text variant="bodySm">{r.use}</Text>
        </View>
      ))}

      <View className="gap-2">
        <Text variant="caption">Tabularne cifre</Text>
        <Text variant="subheading" tabular>
          82,5 kg · 100,0 kg · 7,5 RPE
        </Text>
        <Text variant="bodySm">
          Brojevi koji stoje jedan ispod drugog ne smeju da poskakuju dok se cifre menjaju.
        </Text>
      </View>
    </ScrollView>
  );
}

const meta = {
  title: 'Temelji/Tipografija',
  component: Scale,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Scale>;

export default meta;
export const Skala: StoryObj<typeof meta> = {};
