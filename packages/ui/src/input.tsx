import { useState } from 'react';
import { Pressable, TextInput, type TextInputProps, View } from 'react-native';
import { Icon, type IconName } from './icon';
import { useLabels } from './labels';
import { Text } from './text';

/**
 * The kit's field: a label above, a 56 pt box with a leading icon, and a border that appears only
 * when the field is focused or wrong. Resting fields have no outline at all — the surface is what
 * separates them from the page, which is why a form of six fields still reads as one block.
 */
export interface InputProps extends Omit<TextInputProps, 'className' | 'style'> {
  label?: string;
  icon?: IconName;
  /** Shown under the field, in danger colour. Its presence is what puts the field in the error state. */
  error?: string;
  /** Quiet help under the field, replaced by `error` when there is one. */
  hint?: string;
  /** Adds the eye toggle and starts hidden. */
  secure?: boolean;
  unit?: string;
}

export function Input({
  label,
  icon,
  error,
  hint,
  secure,
  unit,
  editable = true,
  ...rest
}: InputProps) {
  const L = useLabels();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secure);

  const border = error ? 'border-danger' : focused ? 'border-accent' : 'border-transparent';

  return (
    <View className="gap-2">
      {label ? <Text variant="label">{label}</Text> : null}

      <View
        className={`h-control flex-row items-center gap-3 rounded-control border bg-surface px-4 ${border} ${
          editable ? '' : 'opacity-40'
        }`}
      >
        {icon ? <Icon name={icon} size={20} color="#81858D" /> : null}

        <TextInput
          className="flex-1 font-sans text-base text-ink"
          placeholderTextColor="#81858D"
          secureTextEntry={hidden}
          editable={editable}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          {...rest}
        />

        {unit ? <Text variant="bodySm">{unit}</Text> : null}

        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? L.showPassword : L.hidePassword}
            onPress={() => setHidden((h) => !h)}
            hitSlop={8}
          >
            <Icon name={hidden ? 'show' : 'hide'} size={18} color="#81858D" />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View className="flex-row items-center gap-2">
          <Icon name="caution" size={14} color="#EF4444" />
          <Text variant="bodySm" className="text-danger">
            {error}
          </Text>
        </View>
      ) : hint ? (
        <Text variant="bodySm">{hint}</Text>
      ) : null}
    </View>
  );
}
