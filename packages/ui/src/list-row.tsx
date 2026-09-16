import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { Text } from './text';

/**
 * The row every list in the app is made of: a coloured icon tile, a title, a line of meta, and
 * something on the right — a chevron, a value, or a mark. The kit uses it for the training log,
 * the schedule and settings alike, which is why the tile colour is a prop and not a rule.
 */
export interface ListRowProps {
  title: string;
  /** Short facts separated by a dot: "50 ponavljanja · 25 min". */
  meta?: string;
  icon?: keyof typeof Feather.glyphMap;
  /** Tile background. Defaults to the raised surface; a colour marks a kind, never a state. */
  tileClassName?: string;
  value?: string;
  trailing?: 'chevron' | 'check' | 'none';
  onPress?: () => void;
  disabled?: boolean;
}

export function ListRow({
  title,
  meta,
  icon = 'circle',
  tileClassName = 'bg-raised',
  value,
  trailing = 'chevron',
  onPress,
  disabled,
}: ListRowProps) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper
      {...(onPress ? { onPress, accessibilityRole: 'button' as const, disabled } : {})}
      className={`min-h-control flex-row items-center gap-3 rounded-control bg-surface p-3 ${
        disabled ? 'opacity-40' : onPress ? 'active:opacity-80' : ''
      }`}
    >
      <View className={`h-12 w-12 items-center justify-center rounded-sm ${tileClassName}`}>
        <Feather name={icon} size={20} color="#F3F3F4" />
      </View>

      <View className="flex-1 gap-0.5">
        <Text variant="body" className="font-semibold">
          {title}
        </Text>
        {meta ? <Text variant="bodySm">{meta}</Text> : null}
      </View>

      {value ? (
        <Text variant="bodySm" tabular>
          {value}
        </Text>
      ) : null}
      {trailing === 'chevron' ? <Feather name="chevron-right" size={20} color="#81858D" /> : null}
      {trailing === 'check' ? <Feather name="check" size={20} color="#84CC16" /> : null}
    </Wrapper>
  );
}
