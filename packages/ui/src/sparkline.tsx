import { View } from 'react-native';
import Svg, { Circle, Polyline, Rect } from 'react-native-svg';
import { Text } from './text';

/**
 * A line of a few points, no axes: the kit draws progress as a shape, not a chart. One dot per
 * session, the line between them. `Bars` is its sibling for minutes per week.
 */
export interface SparklineProps {
  values: readonly number[];
  width?: number;
  height?: number;
  color?: string;
}

export function Sparkline({ values, width = 140, height = 40, color = '#F97316' }: SparklineProps) {
  if (values.length === 0) return <View style={{ width, height }} />;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 4;
  const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;
  const pts = values.map((v, i) => ({
    x: pad + i * step,
    y: height - pad - ((v - min) / span) * (height - pad * 2),
  }));
  return (
    <Svg width={width} height={height}>
      <Polyline
        points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {pts.map((p) => (
        <Circle key={p.x} cx={p.x} cy={p.y} r={3} fill={color} />
      ))}
    </Svg>
  );
}

export interface BarsProps {
  /** Each bar: how much of `max` it fills, plus a short label under it. */
  items: readonly { value: number; max?: number; label: string }[];
  height?: number;
  color?: string;
  track?: string;
}

export function Bars({ items, height = 70, color = '#F97316', track = '#393C43' }: BarsProps) {
  const w = 40;
  return (
    <View className="flex-row justify-between">
      {items.map((it) => {
        const max = it.max ?? Math.max(...items.map((x) => x.max ?? x.value), 1);
        const h = Math.max(4, Math.round((Math.min(it.value, max) / max) * height));
        return (
          <View key={it.label} className="items-center gap-1.5">
            <Svg width={w} height={height}>
              <Rect x={0} y={0} width={w} height={height} rx={8} fill={track} />
              <Rect x={0} y={height - h} width={w} height={h} rx={8} fill={color} />
            </Svg>
            <Text variant="caption">{it.label}</Text>
          </View>
        );
      })}
    </View>
  );
}
