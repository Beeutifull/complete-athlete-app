import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { StatTile } from './stat-tile';

const meta = {
  title: 'Komponente/Pločica sa brojem',
  component: StatTile,
  args: { value: '103,4', unit: 'kg', label: 'e1RM čučanj' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof StatTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {};

export const Napredak: Story = {
  render: () => (
    <View className="gap-3">
      <View className="flex-row gap-3">
        <StatTile value="103,4" unit="kg" label="e1RM čučanj" note="16. sep · iz serije 82,5 × 5" />
        <StatTile value="1,03" unit="× TM" label="Relativna snaga" note="prosek mase 100,0 kg" />
      </View>
      <View className="flex-row gap-3">
        <StatTile value="120" unit="min" label="Zone 2, nedelja 4" note="plan je tražio 150" />
        <StatTile value="4" label="Zgib — nivo" note="3 sesije na ovom nivou" />
      </View>
      <StatTile value="—" label="Relativna snaga" note="Nedovoljno merenja mase: treba još dva." />
    </View>
  ),
};
