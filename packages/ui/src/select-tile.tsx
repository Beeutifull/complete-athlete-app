import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';

/**
 * A square-ish choice in a grid: glyph on top, one short word under it. The kit uses these where
 * a list of rows would read like a form — equipment in the gym, which joint hurts.
 *
 * Three to a row at 402 pt. Selected is said twice, with an orange border and an orange glyph,
 * so it survives a glance; nothing else on the tile changes. The whole tile is the target.
 */
export interface SelectTileProps {
  label: string;
  icon: IconName;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}

export function SelectTile({ label, icon, selected = false, disabled, onPress }: SelectTileProps) {
  return (
    <Press
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled: !!disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      className={`flex-1 items-center justify-center gap-2.5 rounded-xl border px-2 py-5 ${
        selected ? 'border-accent bg-raised' : 'border-transparent bg-surface'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      <Icon name={icon} size={28} color={selected ? '#F97316' : '#F3F3F4'} />
      <Text variant="label" className="text-center" numberOfLines={1}>
        {label}
      </Text>
    </Press>
  );
}
