import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { View } from 'react-native';
import { Segmented } from './segmented';
import { Text } from './text';

/** Generička komponenta: meta nosi podrazumevane args da priče mogu da ih preuzmu. */
const meta = {
  title: 'Komponente/Segmentna kontrola',
  component: Segmented,
  args: {
    options: [6, 7, 8, 9].map((n) => ({ value: n, label: String(n) })),
    value: 8,
    onChange: () => {},
    size: 'lg',
    accessibilityLabel: 'RPE',
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Segmented<number>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RPE: Story = {
  render: function Render() {
    const [rpe, setRpe] = useState(8);
    return (
      <View className="gap-3">
        <Text variant="caption">RPE — koliko je serija bila teška</Text>
        <Segmented
          size="lg"
          accessibilityLabel="RPE"
          value={rpe}
          onChange={setRpe}
          options={[6, 7, 8, 9].map((n) => ({ value: n, label: String(n) }))}
        />
        <Text variant="bodySm">Cilj ove serije: RPE 7–8.</Text>
      </View>
    );
  },
};

export const CheckIn: Story = {
  render: function Render() {
    const [v, setV] = useState(4);
    return (
      <View className="gap-3">
        <Text variant="caption">San</Text>
        <Segmented
          size="lg"
          accessibilityLabel="San"
          value={v}
          onChange={setV}
          options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))}
        />
      </View>
    );
  },
};

export const Opseg: Story = {
  render: function Render() {
    const [r, setR] = useState('12n');
    return (
      <Segmented
        value={r}
        onChange={setR}
        accessibilityLabel="Opseg"
        options={[
          { value: '4n', label: '4 ned' },
          { value: '12n', label: '12 ned' },
          { value: '1g', label: '1 god' },
          { value: 'sve', label: 'Sve' },
        ]}
      />
    );
  },
};
