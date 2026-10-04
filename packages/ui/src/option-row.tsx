import { Pressable, View } from 'react-native';
import { Icon, type IconName } from './icon';
import { Text } from './text';
import { Tile, type TileTone } from './tile';

/**
 * The row an assessment step is made of: icon, label, and a mark on the right saying whether it is
 * chosen. Measured off the kit — 56 pt tall, 14 pt corner, 16 pt from the screen edge, 8 pt between
 * rows.
 *
 * `single` draws a radio and `multi` a checkbox, because the mark has to say whether picking this
 * one unpicks the last one. The whole row is the target, not the little square.
 */
export interface OptionRowProps {
  label: string;
  selected?: boolean;
  mode?: 'single' | 'multi';
  icon?: IconName;
  /**
   * Puts the icon in a coloured tile instead of drawing it bare — for outcomes that have a colour
   * of their own (pass green, limited yellow, pain red), never for a state of the row.
   */
  tone?: TileTone;
  /** A second line for what the choice means — kept to one line on purpose. */
  detail?: string;
  /** A number on the right instead of the mark: the row states a result rather than a choice. */
  value?: string;
  disabled?: boolean;
  onPress?: () => void;
}

export function OptionRow({
  label,
  selected = false,
  mode = 'single',
  icon,
  tone,
  detail,
  value,
  disabled,
  onPress,
}: OptionRowProps) {
  return (
    <Pressable
      accessibilityRole={mode === 'single' ? 'radio' : 'checkbox'}
      accessibilityState={{ selected, checked: selected, disabled: !!disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-control flex-row items-center gap-3 rounded-row border px-4 py-3 ${
        selected ? 'border-accent bg-raised' : 'border-transparent bg-surface'
      } ${disabled ? 'opacity-40' : 'active:opacity-80'}`}
    >
      {icon && tone ? (
        <Tile icon={icon} tone={tone} size="md" />
      ) : icon ? (
        <Icon name={icon} size={20} color={selected ? '#F97316' : '#81858D'} />
      ) : null}

      <View className="flex-1">
        <Text variant="body" className="font-semibold">
          {label}
        </Text>
        {detail ? <Text variant="bodySm">{detail}</Text> : null}
      </View>

      {value !== undefined ? (
        <Text variant="bodySm" tabular>
          {value}
        </Text>
      ) : (
        <View
          className={`h-6 w-6 items-center justify-center border-2 ${
            mode === 'single' ? 'rounded-pill' : 'rounded-xs'
          } ${selected ? 'border-accent bg-accent' : 'border-subtle'}`}
        >
          {selected ? (
            mode === 'single' ? (
              <View className="h-2 w-2 rounded-pill bg-accent-fg" />
            ) : (
              <Icon name="done" size={14} color="#FFFFFF" />
            )
          ) : null}
        </View>
      )}
    </Pressable>
  );
}
