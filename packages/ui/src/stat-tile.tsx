import { View } from 'react-native';
import { Text } from './text';

/**
 * One number and what it is. The kit fills these tiles with colour and a small chart; here the
 * number carries it, because document 14 §9 forbids turning a measurement into a grade — a tile
 * says 82,5 kg, never "good".
 */
export interface StatTileProps {
  value: string;
  unit?: string;
  label: string;
  /** A quiet second line: where the number came from, or what it was last time. */
  note?: string;
  className?: string;
}

export function StatTile({ value, unit, label, note, className }: StatTileProps) {
  return (
    <View className={`flex-1 gap-1 rounded-control bg-surface p-4 ${className ?? ''}`}>
      <Text variant="caption">{label}</Text>
      <View className="flex-row items-baseline gap-1">
        <Text variant="title" tabular>
          {value}
        </Text>
        {unit ? <Text variant="bodySm">{unit}</Text> : null}
      </View>
      {note ? <Text variant="bodySm">{note}</Text> : null}
    </View>
  );
}
