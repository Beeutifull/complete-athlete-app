import { ActivityIndicator, type PressableProps, View } from 'react-native';
import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm';

/**
 * The kit's button, measured off its own screens: 56 pt tall, 14 pt corner, full width where it is
 * the one thing to do, label in SemiBold with an arrow when it moves you forward. Not a pill — the
 * kit never rounds a control to its own half-height.
 *
 * One accent only: a screen with two orange buttons has no primary action.
 */
const SIZES: Record<ButtonSize, { box: string; label: 'body' | 'bodySm'; icon: number }> = {
  lg: { box: 'h-control px-6', label: 'body', icon: 20 },
  md: { box: 'h-12 px-5', label: 'body', icon: 18 },
  sm: { box: 'h-9 px-4', label: 'bodySm', icon: 16 },
};

const VARIANTS: Record<ButtonVariant, { box: string; text: string }> = {
  primary: { box: 'bg-accent active:bg-accent-press', text: 'text-accent-fg' },
  secondary: { box: 'bg-surface active:opacity-80', text: 'text-ink' },
  outline: { box: 'border border-line active:opacity-70', text: 'text-ink' },
  ghost: { box: 'active:opacity-60', text: 'text-ink' },
  danger: { box: 'bg-danger active:opacity-85', text: 'text-accent-fg' },
};

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style' | 'className'> {
  label: string;
  variant?: ButtonVariant | undefined;
  size?: ButtonSize | undefined;
  /** Icon shown after the label, from the system's own set. */
  icon?: IconName | undefined;
  loading?: boolean | undefined;
  fullWidth?: boolean | undefined;
  className?: string | undefined;
}

export function Button({
  label,
  variant = 'primary',
  size = 'lg',
  icon,
  loading,
  fullWidth = true,
  disabled,
  className,
  ...rest
}: ButtonProps) {
  const s = SIZES[size];
  const v = VARIANTS[variant];
  const off = disabled || loading;

  return (
    <Press
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      className={`${s.box} ${v.box} ${fullWidth ? 'w-full' : 'self-start'} ${
        off ? 'opacity-40' : ''
      } flex-row items-center justify-center rounded-control ${className ?? ''}`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' || variant === 'danger' ? '#fff' : '#F97316'}
        />
      ) : (
        <View className="flex-row items-center gap-2">
          <Text variant={s.label} className={`font-semibold ${v.text}`}>
            {label}
          </Text>
          {icon ? (
            <Icon
              name={icon}
              size={s.icon}
              color={variant === 'primary' || variant === 'danger' ? '#FFFFFF' : '#F97316'}
            />
          ) : null}
        </View>
      )}
    </Press>
  );
}
