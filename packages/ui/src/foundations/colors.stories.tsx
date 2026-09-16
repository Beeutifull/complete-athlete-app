import type { Meta, StoryObj } from '@storybook/react';
import { ScrollView, View } from 'react-native';
import { Text } from '../text';

/**
 * The palette exactly as the kit documents it. The hex values are the kit's own labels, not
 * colours sampled from a screenshot: a screenshot is a Display P3 capture, and sampling one gives
 * a desaturated orange (#E87A35 where the kit says #F97316) while the greys come back exact.
 * Zero-saturation colours surviving a gamut conversion untouched is the signature of that
 * artefact, so the labels are what is true.
 */
const SCALES = {
  'Sandow Gray': {
    10: '#F3F3F4',
    20: '#D7D8D9',
    30: '#BABBBE',
    40: '#9EA0A5',
    50: '#81858D',
    60: '#676C75',
    70: '#50535B',
    80: '#393C43',
    90: '#24262B',
    100: '#111214',
  },
  'Pulse Orange': {
    10: '#FFEDD5',
    20: '#FED7AA',
    30: '#FDBA74',
    40: '#FB923C',
    50: '#F97316',
    60: '#EA580C',
    70: '#C2410C',
    80: '#9A3412',
    90: '#7C2D12',
    100: '#431407',
  },
  'Tabata Blue': {
    10: '#DBEAFE',
    20: '#BFDBFE',
    30: '#93C5FD',
    40: '#60A5FA',
    50: '#3B82F6',
    60: '#2563EB',
    70: '#1D4ED8',
    80: '#1E40AF',
    90: '#1E3A8A',
    100: '#172554',
  },
  'Endurance Red': {
    10: '#FEE2E2',
    20: '#FECACA',
    30: '#FCA5A5',
    40: '#F87171',
    50: '#EF4444',
    60: '#DC2626',
    70: '#B91C1C',
    80: '#991B1B',
    90: '#7F1D1D',
    100: '#450A0A',
  },
  'Calorie Yellow': {
    10: '#FEF9C3',
    20: '#FEF08A',
    30: '#FDE047',
    40: '#FACC15',
    50: '#EAB308',
    60: '#CA8A04',
    70: '#A16207',
    80: '#854D0E',
    90: '#713F12',
    100: '#422006',
  },
  'Spinach Green': {
    10: '#ECFCCB',
    20: '#D9F99D',
    30: '#BEF264',
    40: '#A3E635',
    50: '#84CC16',
    60: '#65A30D',
    70: '#4D7C0F',
    80: '#3F6212',
    90: '#365314',
    100: '#1A2E05',
  },
  'Agility Purple': {
    10: '#F3E8FF',
    20: '#E9D5FF',
    30: '#D8B4FE',
    40: '#C084FC',
    50: '#A855F7',
    60: '#9333EA',
    70: '#7E22CE',
    80: '#6B21A8',
    90: '#581C87',
    100: '#3B0764',
  },
} as const;

/**
 * What each colour is allowed to mean. The kit keeps these apart and so do we. Classes are spelled
 * out rather than built from the token name: Tailwind reads the source, it does not run it.
 */
const ROLES = [
  ['bg-accent', 'accent · Orange 50', 'Radnja i napredak. Jedan po ekranu.'],
  ['bg-info', 'info · Blue 50', 'Izabrana vrednost, današnji dan, obaveštenje — nikad radnja.'],
  ['bg-success', 'success · Green 50', 'Urađeno, kapija otvorena, bez bola.'],
  ['bg-warning', 'warning · Yellow 50', 'Telo traži lakšu nedelju; pitanje koje čeka odgovor.'],
  ['bg-danger', 'danger · Red 50', 'Crvena zastavica, prekid, brisanje. Nije greška zahteva.'],
] as const;

function Swatches() {
  return (
    <ScrollView contentContainerStyle={{ gap: 32, paddingBottom: 48 }}>
      {Object.entries(SCALES).map(([family, steps]) => (
        <View key={family} className="gap-3">
          <Text variant="subheading">{family}</Text>
          <View className="flex-row flex-wrap gap-2">
            {Object.entries(steps).map(([step, hex]) => (
              <View key={step} className="w-[88px] gap-1">
                <View
                  className="h-16 w-full rounded-sm border border-line"
                  style={{ backgroundColor: hex }}
                />
                <Text variant="caption">{`${family.split(' ')[1]} ${step}`}</Text>
                <Text variant="caption" className="normal-case text-muted">
                  {hex}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ))}

      <View className="gap-3">
        <Text variant="subheading">Uloge</Text>
        {ROLES.map(([cls, name, meaning]) => (
          <View key={cls} className="flex-row items-start gap-3 rounded-sm bg-surface p-3">
            <View className={`h-10 w-10 rounded-sm ${cls}`} />
            <View className="flex-1">
              <Text variant="label">{name}</Text>
              <Text variant="bodySm">{meaning}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const meta = {
  title: 'Temelji/Boje',
  component: Swatches,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Swatches>;

export default meta;

export const Skale: StoryObj<typeof meta> = {};
