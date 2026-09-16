import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { RestTimer } from './rest-timer';
import { SetRow } from './set-row';
import { Text } from './text';

const meta = {
  title: 'Komponente/Tajmer odmora',
  component: RestTimer,
  args: { startedAt: new Date(), targetSec: 150 },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof RestTimer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Tece: Story = {
  render: () => <RestTimer startedAt={new Date()} targetSec={150} onSkip={() => {}} />,
};

export const Pri_kraju: Story = {
  render: () => (
    <RestTimer startedAt={new Date(Date.now() - 140_000)} targetSec={150} onSkip={() => {}} />
  ),
};

export const Isteklo: Story = {
  render: () => (
    <RestTimer startedAt={new Date(Date.now() - 190_000)} targetSec={150} onSkip={() => {}} />
  ),
};

/** Zašto stoji u listi a ne preko celog ekrana: sledeća serija mora da se vidi. */
export const USesiji: Story = {
  render: () => (
    <View className="gap-3">
      <RestTimer startedAt={new Date(Date.now() - 45_000)} targetSec={150} onSkip={() => {}} />
      <View className="gap-1">
        <Text variant="subheading">Zadnji čučanj</Text>
        <SetRow
          index={1}
          state="done"
          planned={{ kg: 82.5, reps: 5 }}
          values={{ kg: 82.5, reps: 5, rpe: 7 }}
        />
        <SetRow index={2} state="waiting" planned={{ kg: 82.5, reps: 5 }} onOpen={() => {}} />
        <SetRow index={3} state="waiting" planned={{ kg: 82.5, reps: 5 }} />
      </View>
    </View>
  ),
};
