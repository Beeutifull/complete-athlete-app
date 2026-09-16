import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { ProgressBar, StepChip } from './progress';
import { Text } from './text';

const meta = {
  title: 'Komponente/Napredak',
  component: ProgressBar,
  args: { value: 0.45 },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Traka: Story = {
  render: () => (
    <View className="gap-6">
      <ProgressBar value={4 / 9} label="Procena" count={{ done: 4, total: 9 }} />
      <ProgressBar value={7 / 18} label="Sesija" count={{ done: 7, total: 18 }} />
      <ProgressBar value={120 / 150} label="Zone 2 ove nedelje" count={{ done: 120, total: 150 }} />
      <ProgressBar value={0} label="Nije počelo" />
      <ProgressBar value={1} label="Gotovo" />
    </View>
  ),
};

export const Korak: Story = {
  render: () => (
    <View className="flex-row items-center gap-3">
      <Text variant="subheading">Procena</Text>
      <StepChip step={4} total={9} />
    </View>
  ),
};
