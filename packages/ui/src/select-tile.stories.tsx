import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { View } from 'react-native';
import type { IconName } from './icon';
import { SelectTile } from './select-tile';

const meta = {
  title: 'Komponente/Pločica izbora',
  component: SelectTile,
  args: { label: 'Šipka', icon: 'barbell' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SelectTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Osnovno: Story = { args: { selected: true } };

function Grid({
  items,
  initial,
}: {
  items: { id: IconName; label: string }[];
  initial: IconName[];
}) {
  const [on, setOn] = useState<IconName[]>(initial);
  const rows: (typeof items)[] = [];
  for (let i = 0; i < items.length; i += 3) rows.push(items.slice(i, i + 3));
  return (
    <View className="gap-2 px-gutter">
      {rows.map((row) => (
        <View key={row.map((it) => it.id).join()} className="flex-row gap-2">
          {row.map((it) => (
            <SelectTile
              key={it.id}
              label={it.label}
              icon={it.id}
              selected={on.includes(it.id)}
              onPress={() =>
                setOn((v) => (v.includes(it.id) ? v.filter((x) => x !== it.id) : [...v, it.id]))
              }
            />
          ))}
          {row.length < 3 ? <View style={{ flex: 3 - row.length }} /> : null}
        </View>
      ))}
    </View>
  );
}

/** Oprema u sali (ekran B1) — ključevi su API enum, pa ikona ide pravo iz odgovora. */
export const Oprema: Story = {
  render: () => (
    <Grid
      initial={['barbell', 'dumbbell', 'leg_press', 'cable', 'bike']}
      items={[
        { id: 'barbell', label: 'Šipka' },
        { id: 'dumbbell', label: 'Bučice' },
        { id: 'kettlebell', label: 'Girja' },
        { id: 'leg_press', label: 'Leg press' },
        { id: 'cable', label: 'Kabl' },
        { id: 'bike', label: 'Bicikl' },
        { id: 'rower', label: 'Veslo' },
        { id: 'pull_up_bar', label: 'Zgib' },
        { id: 'trap_bar', label: 'Trap šipka' },
      ]}
    />
  ),
};

/** Zglob koji boli (ekran C10) — jedan izbor, ali isti crtež. */
export const Zglob: Story = {
  render: () => (
    <Grid
      initial={['knee_left']}
      items={[
        { id: 'knee_left', label: 'Koleno levo' },
        { id: 'knee_right', label: 'Koleno desno' },
        { id: 'hip', label: 'Kuk' },
        { id: 'low_back', label: 'Donja leđa' },
        { id: 'shoulder', label: 'Rame' },
        { id: 'other', label: 'Drugo' },
      ]}
    />
  ),
};
