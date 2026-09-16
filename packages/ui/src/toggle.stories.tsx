import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { View } from 'react-native';
import { Toggle } from './toggle';

const meta = {
  title: 'Komponente/Prekidač',
  component: Toggle,
  args: { value: true, onChange: () => {}, label: 'Jutarnja težina' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = {};

export const Podesavanja: Story = {
  render: function Render() {
    const [on, setOn] = useState({ weight: true, waist: true, pain: true, training: false });
    return (
      <View className="gap-2">
        <Toggle
          label="Jutarnja težina"
          detail="Svako jutro u 7.30"
          value={on.weight}
          onChange={(v) => setOn((s) => ({ ...s, weight: v }))}
        />
        <Toggle
          label="Struk"
          detail="Jednom nedeljno, nedeljom"
          value={on.waist}
          onChange={(v) => setOn((s) => ({ ...s, waist: v }))}
        />
        <Toggle
          label="Pitanje o bolu"
          detail="Kad stoji neodgovoreno"
          value={on.pain}
          onChange={(v) => setOn((s) => ({ ...s, pain: v }))}
        />
        <Toggle
          label="Podsetnik za trening"
          detail="Plan već zna kad treniraš"
          value={on.training}
          onChange={(v) => setOn((s) => ({ ...s, training: v }))}
          disabled
        />
      </View>
    );
  },
};
