import { useRef, useState } from 'react';
import { type GestureResponderEvent, type LayoutChangeEvent, View } from 'react-native';
import { Text } from './text';

/**
 * One number on a line, picked with a thumb. The kit's slider: a thin raised track, orange fill
 * up to the thumb, and the thumb *is* the readout — a pill with the number in it, so the athlete
 * never looks in two places.
 *
 * Whole numbers only. Pain runs 0–10 and nobody feels 6,3; snapping also makes the thumb settle
 * where the finger lifts instead of trembling under it.
 *
 * No gesture library. React Native's own responder system is enough for a one-axis drag: the
 * track claims the touch, and every move maps the finger's page x to a value.
 */
export interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Words under the two ends, e.g. „0 · bez bola" and „10 · najgori". */
  hints?: { min: string; max: string };
  accessibilityLabel?: string;
  disabled?: boolean;
}

const THUMB_W = 40;
const THUMB_H = 28;

export function Slider({
  value,
  onChange,
  min = 0,
  max = 10,
  hints,
  accessibilityLabel,
  disabled,
}: SliderProps) {
  const track = useRef<View>(null);
  const [width, setWidth] = useState(0);
  const left = useRef(0);

  const ratio = max > min ? (value - min) / (max - min) : 0;
  const usable = Math.max(width - THUMB_W, 0);
  const thumbX = ratio * usable;

  const measure = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
    // Page x of the track, so a finger anywhere on screen maps to a value.
    track.current?.measureInWindow((x) => {
      left.current = x;
    });
  };

  const fromTouch = (e: GestureResponderEvent) => {
    if (disabled || usable <= 0) return;
    const x = e.nativeEvent.pageX - left.current - THUMB_W / 2;
    const next = Math.round(min + (Math.min(Math.max(x, 0), usable) / usable) * (max - min));
    if (next !== value) onChange(next);
  };

  return (
    <View className={`gap-1.5 ${disabled ? 'opacity-40' : ''}`}>
      <View
        ref={track}
        onLayout={measure}
        onStartShouldSetResponder={() => !disabled}
        onMoveShouldSetResponder={() => !disabled}
        onResponderGrant={fromTouch}
        onResponderMove={fromTouch}
        accessible
        accessibilityRole="adjustable"
        {...(accessibilityLabel ? { accessibilityLabel } : {})}
        accessibilityValue={{ min, max, now: value }}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'increment') onChange(Math.min(value + 1, max));
          if (e.nativeEvent.actionName === 'decrement') onChange(Math.max(value - 1, min));
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        className="justify-center"
        style={{ height: THUMB_H + 12 }}
      >
        <View className="h-1.5 rounded-pill bg-raised" style={{ marginHorizontal: THUMB_W / 2 }}>
          <View className="h-1.5 rounded-pill bg-accent" style={{ width: `${ratio * 100}%` }} />
        </View>
        <View
          pointerEvents="none"
          className="absolute items-center justify-center rounded-pill bg-accent"
          style={{ width: THUMB_W, height: THUMB_H, left: thumbX }}
        >
          <Text variant="label" tabular className="text-accent-fg">
            {String(value)}
          </Text>
        </View>
      </View>

      {hints ? (
        <View className="flex-row justify-between">
          <Text variant="caption">{hints.min}</Text>
          <Text variant="caption">{hints.max}</Text>
        </View>
      ) : null}
    </View>
  );
}
