import { type IconName, SelectTile, Slider, Text } from '@complete-athlete/ui';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const OPREMA: { id: IconName; label: string }[] = [
  { id: 'barbell', label: 'Šipka' },
  { id: 'dumbbell', label: 'Bučice' },
  { id: 'kettlebell', label: 'Girja' },
  { id: 'leg_press', label: 'Leg press' },
  { id: 'cable', label: 'Kabl' },
  { id: 'bike', label: 'Bicikl' },
  { id: 'rower', label: 'Veslo' },
  { id: 'pull_up_bar', label: 'Zgib' },
  { id: 'trap_bar', label: 'Trap šipka' },
];
const ZGLOB: { id: IconName; label: string }[] = [
  { id: 'knee_left', label: 'Koleno levo' },
  { id: 'knee_right', label: 'Koleno desno' },
  { id: 'hip', label: 'Kuk' },
  { id: 'low_back', label: 'Donja leđa' },
  { id: 'shoulder', label: 'Rame' },
  { id: 'other', label: 'Drugo' },
];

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
    <View className="gap-2">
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
        </View>
      ))}
    </View>
  );
}

/** Dev: pločice izbora sa ikonama — B1 oprema i C10 zglob, kao u Figmi. */
export default function Plocice() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: 48 }}
    >
      <View className="gap-8 px-gutter">
        <View className="gap-3">
          <Text variant="subheading">Oprema u sali</Text>
          <Grid items={OPREMA} initial={['barbell', 'dumbbell', 'leg_press', 'cable', 'bike']} />
        </View>
        <View className="gap-3">
          <Text variant="subheading">Jačina · 0–10</Text>
          <Slider
            value={4}
            onChange={() => {}}
            hints={{ min: '0 · bez bola', max: '10 · najgori' }}
          />
        </View>
        <View className="gap-3">
          <Text variant="subheading">Zglob</Text>
          <Grid items={ZGLOB} initial={['knee_left']} />
        </View>
      </View>
    </ScrollView>
  );
}
