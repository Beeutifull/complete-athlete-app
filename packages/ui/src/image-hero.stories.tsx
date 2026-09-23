import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { Button } from './button';
import { ImageHero } from './image-hero';
import { Prescription } from './prescription';
import { ProgressBar } from './progress';
import { SetRow } from './set-row';
import { Text } from './text';

/**
 * The stories deliberately include a photograph that is **bright exactly where the text sits**.
 * That is the case the scrim exists for, and the only way to know it holds is to look at it.
 */
const DARK = { uri: 'https://picsum.photos/id/1011/750/1350' };
const BRIGHT = { uri: 'https://picsum.photos/id/1067/750/1350' };

const meta = {
  title: 'Komponente/Slika iznad',
  component: ImageHero,
  args: { source: DARK, title: 'Zagrevanje leđa' },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <View style={{ width: 375, height: 812, alignSelf: 'center' }}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof ImageHero>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The full-screen exercise, as in the reference: photo, pill, name, what to do. */
export const CeoEkran: Story = {
  args: {
    source: DARK,
    eyebrow: 'Vežba 1 od 6',
    title: 'Zagrevanje leđa',
    meta: '2 serije · 10 ponavljanja · RPE ≤ 6',
    insetTop: 44,
    onBack: () => {},
    onPrev: () => {},
    onNext: () => {},
    children: (
      <View style={{ gap: 16 }}>
        <ProgressBar value={0.35} />
        <Button label="Počni" icon="forward" />
      </View>
    ),
  },
};

/**
 * The reason the scrim is eased and reaches 62 %: a bright photograph. If the title is readable
 * here it is readable everywhere, and this story is the check — not a number in a document.
 */
export const SvetlaFotografija: Story = {
  args: {
    ...CeoEkran.args,
    source: BRIGHT,
    title: 'Bicikl',
    meta: '22 min · zona 2 · puls 128–142',
  },
};

/**
 * The shape the session screen actually needs. The photograph says which exercise this is; the
 * work — weight, reps, RPE — happens below it on the normal surface, where a number is easy to
 * read and a field is easy to hit.
 */
export const KaoZaglavlje: Story = {
  render: () => (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <ImageHero
        source={DARK}
        height={320}
        insetTop={44}
        eyebrow="Vežba 3 od 6"
        title="Čučanj"
        onBack={() => {}}
      />
      <View style={{ padding: 16, gap: 12 }}>
        <Prescription sets={3} reps={5} kg={82.5} rpe={{ max: 7 }} restSec={180} />
        <SetRow
          index={1}
          state="done"
          planned={{ kg: 82.5, reps: 5 }}
          values={{ kg: 82.5, reps: 5, rpe: 7 }}
        />
        <SetRow index={2} state="waiting" planned={{ kg: 82.5, reps: 5 }} />
        <SetRow index={3} state="waiting" planned={{ kg: 82.5, reps: 5 }} />
      </View>
    </View>
  ),
};

/** Without a photograph at all — the fallback every exercise must survive. */
export const BezSlike: Story = {
  render: () => (
    <View style={{ flex: 1, backgroundColor: '#24262B', justifyContent: 'flex-end', padding: 16 }}>
      <Text variant="display" style={{ color: '#FFFFFF' }}>
        Španski čučanj
      </Text>
      <Text variant="body" style={{ color: 'rgba(255,255,255,0.72)' }}>
        Slika još nije snimljena. Ekran radi isto.
      </Text>
    </View>
  ),
};
