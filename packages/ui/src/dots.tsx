import { View } from 'react-native';

/**
 * Seven movements, one row of dots: done is green, the current one is a longer orange pill, the
 * rest are grey. Says "how many are left" without a number, for a sequence too short to count.
 */
export interface DotsProps {
  total: number;
  /** 1-based index of the current item. */
  current: number;
}

export function Dots({ total, current }: DotsProps) {
  return (
    <View className="flex-row justify-center gap-2">
      {Array.from({ length: total }, (_, i) => i + 1).map((i) => (
        <View
          key={i}
          className={`h-2.5 rounded-pill ${
            i < current ? 'w-2.5 bg-success' : i === current ? 'w-7 bg-accent' : 'w-2.5 bg-raised'
          }`}
        />
      ))}
    </View>
  );
}
