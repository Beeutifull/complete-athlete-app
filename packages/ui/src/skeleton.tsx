import { View } from 'react-native';

/**
 * The shape of what is coming, while it comes. A skeleton is honest only if it matches what
 * arrives: a row that turns out to be two lines should not have been drawn as one.
 *
 * No shimmer. The screen is opened between sets, and a moving surface reads as something happening
 * when nothing is.
 */
export interface SkeletonProps {
  /** Height in points; width fills unless given. */
  height?: number;
  width?: number | `${number}%`;
  rounded?: 'sm' | 'control' | 'pill';
}

export function Skeleton({ height = 16, width = '100%', rounded = 'sm' }: SkeletonProps) {
  const radius =
    rounded === 'pill' ? 'rounded-pill' : rounded === 'control' ? 'rounded-control' : 'rounded-sm';
  return <View className={`bg-surface ${radius}`} style={{ height, width }} />;
}

/** The shape of one list row: tile, two lines, trailing mark. */
export function SkeletonRow() {
  return (
    <View className="min-h-control flex-row items-center gap-3 rounded-control bg-surface p-3">
      <View className="h-12 w-12 rounded-sm bg-raised" />
      <View className="flex-1 gap-2">
        <View className="h-4 w-1/2 rounded-sm bg-raised" />
        <View className="h-3 w-3/4 rounded-sm bg-raised" />
      </View>
    </View>
  );
}
