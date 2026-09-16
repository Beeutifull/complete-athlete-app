import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { ListRow } from './list-row';
import { SectionHeader } from './section-header';

const meta = {
  title: 'Komponente/Zaglavlje sekcije',
  component: SectionHeader,
  args: { title: 'Glavna snaga' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SectionHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = { args: { meta: '6 serija' } };

export const USesiji: Story = {
  render: () => (
    <View>
      <SectionHeader title="Zagrevanje" meta="8 min" />
      <ListRow title="Bicikl" meta="5 min · RPE 2–3" icon="cardio" trailing="none" />
      <SectionHeader title="Glavna snaga" meta="6 serija" />
      <ListRow title="Zadnji čučanj" meta="3×5 @ 82,5 kg · RPE 7–8" icon="strength" />
      <ListRow title="Bench press" meta="3×6 @ 60 kg · RPE 7" icon="strength" />
      <SectionHeader title="Dnevnik" action={{ label: 'Sve', onPress: () => {} }} />
      <ListRow title="Snaga A" meta="16. sep · 18 serija" icon="strength" trailing="check" />
    </View>
  ),
};
