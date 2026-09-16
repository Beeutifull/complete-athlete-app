import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { PainFlagCard, RedFlagCard } from './safety';

const meta = {
  title: 'Komponente/Bol i zastavice',
  component: PainFlagCard,
  args: { joint: 'Koleno levo', status: 'ACTIVE', since: 'od 15. septembra' },
  argTypes: { status: { control: 'select', options: ['PENDING', 'ACTIVE', 'REVIEW', 'CLEARED'] } },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PainFlagCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {};

/** Doseg je ono što se lako pogreši: jedna prijava nije obrazac, aktivna oznaka pokriva ceo zglob. */
export const Doseg: Story = {
  render: () => (
    <View className="gap-3">
      <PainFlagCard
        joint="Koleno levo"
        status="PENDING"
        since="od 16. septembra"
        covers={['Zadnji čučanj']}
      />
      <PainFlagCard
        joint="Koleno levo"
        status="ACTIVE"
        since="od 15. septembra"
        count={2}
        covers={['Zadnji čučanj', 'Split čučanj', 'Potisak nogama', 'Iskorak unazad']}
        ceiling="Povratak ide na 90% poslednje radne težine, sa pitanjem posle prve serije."
      />
      <PainFlagCard joint="Rame desno" status="REVIEW" since="od 9. septembra" count={3} />
      <PainFlagCard joint="Kuk levo" status="CLEARED" since="ugašeno 14. septembra" />
    </View>
  ),
};

/** Najozbiljniji ekran u aplikaciji — miran, bez procene uzroka. */
export const CrvenaZastavica: Story = {
  render: () => (
    <RedFlagCard
      joint="koleno levo"
      since="od 16. septembra"
      blocks="Danas nema vežbi za noge. Gornji deo i bicikl mogu ako su bez bola."
      answers={[
        'Koleno je „pobeglo" ili imalo osećaj bežanja, makar bez pada',
        'Ima otok posle treninga koji ne prolazi 24–48 h',
      ]}
    />
  ),
};
