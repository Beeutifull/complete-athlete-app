import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { View } from 'react-native';
import { RpePicker } from './rpe-picker';
import { Text } from './text';

const meta = {
  title: 'Komponente/RPE',
  component: RpePicker,
  args: { value: 8, onChange: () => {}, target: { min: 7, max: 8 } },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof RpePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {
  render: function Render() {
    const [v, setV] = useState<number | undefined>(8);
    return (
      <View className="gap-3">
        <RpePicker value={v} onChange={setV} target={{ min: 7, max: 8 }} />
        <Text variant="bodySm">{v === undefined ? 'Nije izabrano' : `Izabrano: RPE ${v}`}</Text>
      </View>
    );
  },
};

/** Devet vrednosti u pet meta: cela brojka plus prekidač za pola. */
export const Polovine: Story = {
  render: function Render() {
    const [v, setV] = useState<number | undefined>(7.5);
    return (
      <View className="gap-3">
        <RpePicker value={v} onChange={setV} target={{ min: 7, max: 8 }} />
        <Text variant="bodySm">
          RPE ide 6–10 u polovinama, što je devet vrednosti — previše za jedan red meta koje pogađa
          znojav palac. Pet celih brojeva i prekidač „,5" daju istih devet, a šest meta.
        </Text>
      </View>
    );
  },
};

export const BezCilja: Story = {
  render: function Render() {
    const [v, setV] = useState<number | undefined>(undefined);
    return <RpePicker value={v} onChange={setV} />;
  },
};
