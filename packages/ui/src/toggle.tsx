import { Pressable, View } from 'react-native';
import { Text } from './text';

/**
 * The kit's switch: orange when on, grey when off, sitting on a surface row with a label. Used for
 * settings and nothing else — a toggle promises that the change happens now, so anything needing
 * confirmation is a button, not this.
 */
export interface ToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
  label?: string;
  detail?: string;
  disabled?: boolean;
}

export function Toggle({ value, onChange, label, detail, disabled }: ToggleProps) {
  const track = (
    <View
      className={`h-8 w-14 justify-center rounded-pill p-1 ${
        value ? 'bg-accent' : 'bg-raised'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      <View className={`h-6 w-6 rounded-pill bg-white ${value ? 'self-end' : 'self-start'}`} />
    </View>
  );

  if (!label) {
    return (
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: value, disabled: !!disabled }}
        disabled={disabled}
        onPress={() => onChange(!value)}
      >
        {track}
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled: !!disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => onChange(!value)}
      className="min-h-control flex-row items-center gap-3 rounded-control bg-surface p-3 active:opacity-80"
    >
      <View className="flex-1 gap-0.5">
        <Text variant="body" className="font-semibold">
          {label}
        </Text>
        {detail ? <Text variant="bodySm">{detail}</Text> : null}
      </View>
      {track}
    </Pressable>
  );
}
