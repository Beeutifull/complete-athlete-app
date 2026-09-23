import { View } from 'react-native';
import { Text } from './text';

/**
 * Three numbers in a row with a word under each — the kit's summary line under a hero: „58 min ·
 * 18 serija · 3×5". No boxes; the numbers sit on the page, centred, and the eye reads them as one
 * sentence. For a number that deserves its own box use StatTile.
 */
export interface StatTrioProps {
  items: readonly [Stat, Stat, Stat];
}

interface Stat {
  value: string;
  label: string;
}

export function StatTrio({ items }: StatTrioProps) {
  return (
    <View className="flex-row">
      {items.map((it) => (
        <View key={it.label} className="flex-1 items-center gap-0.5">
          <Text variant="subheading" tabular>
            {it.value}
          </Text>
          <Text variant="caption" className="text-muted">
            {it.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
