import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { EmptyState } from './empty-state';

const meta = {
  title: 'Komponente/Prazno stanje',
  component: EmptyState,
  args: { title: 'Nema ničega ovde' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {};

/** Prazno je rezultat, ne greška — i svako duguje jedan put napred. */
export const Slucajevi: Story = {
  render: () => (
    <View className="gap-3">
      <EmptyState
        icon="doneCircle"
        title="Plan je gotov"
        detail="12 nedelja od 14. septembra. Sledeći korak je ponovna procena."
        action={{ label: 'Počni procenu', onPress: () => {} }}
      />
      <EmptyState
        icon="calendar"
        title="Danas nema treninga"
        detail="Sledeća sesija je u četvrtak. Do tada: mobilnost i hodanje."
      />
      <EmptyState
        icon="strength"
        title="Nedovoljno merenja mase"
        detail="Relativna snaga traži četiri jutarnja merenja. Imaš dva."
        action={{ label: 'Upiši težinu', onPress: () => {} }}
      />
      <EmptyState
        icon="blocked"
        title="Nema mreže"
        detail="Prikazan je poslednji poznati dan. Upisi čekaju i poslaće se sami."
      />
      <EmptyState
        icon="doneCircle"
        title="Sve je čisto"
        detail="Nema aktivnih oznaka bola ni crvenih zastavica."
      />
    </View>
  ),
};
