import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { View } from 'react-native';
import { Slider } from './slider';

const meta = {
  title: 'Komponente/Klizač',
  component: Slider,
  args: { value: 4, onChange: () => {} },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Jačina bola 0–10 (ekran C10): palac je i pokazivač vrednosti. */
export const Jacina: Story = {
  render: function Render() {
    const [v, setV] = useState(4);
    return (
      <View className="px-gutter py-6">
        <Slider
          value={v}
          onChange={setV}
          hints={{ min: '0 · bez bola', max: '10 · najgori' }}
          accessibilityLabel="Jačina bola"
        />
      </View>
    );
  },
};
