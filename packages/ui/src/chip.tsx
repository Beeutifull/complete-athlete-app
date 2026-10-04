import { Pressable, View } from 'react-native';
import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';

export type ChipTone = 'default' | 'neutral' | 'accent' | 'info' | 'danger';

/**
 * A short, dense label: a joint, a restriction, a filter, a session id. Small enough that several
 * sit in a row, large enough to be a target (the kit keeps them at 32 pt with a 10 pt corner).
 */
export interface ChipProps {
  label: string;
  tone?: ChipTone;
  selected?: boolean;
  icon?: IconName;
  onPress?: () => void;
  onRemove?: () => void;
}

const TONES: Record<ChipTone, { on: string; off: string; text: string; tint: string }> = {
  default: { on: 'bg-accent', off: 'bg-surface', text: 'text-ink', tint: '#81858D' },
  /** One layer up, for chips that sit on a surface card and must still read as chips. */
  neutral: { on: 'bg-accent', off: 'bg-raised', text: 'text-ink', tint: '#81858D' },
  accent: { on: 'bg-accent', off: 'bg-accent-soft', text: 'text-ink', tint: '#F97316' },
  info: { on: 'bg-info', off: 'bg-info-soft', text: 'text-ink', tint: '#3B82F6' },
  danger: { on: 'bg-danger', off: 'bg-danger-soft', text: 'text-ink', tint: '#EF4444' },
};

export function Chip({ label, tone = 'default', selected, icon, onPress, onRemove }: ChipProps) {
  const t = TONES[tone];
  const Wrapper = onPress ? Press : View;

  return (
    <Wrapper
      {...(onPress
        ? { onPress, accessibilityRole: 'button' as const, accessibilityState: { selected } }
        : {})}
      className={`h-8 flex-row items-center gap-1.5 rounded-sm px-3 ${selected ? t.on : t.off}`}
    >
      {icon ? <Icon name={icon} size={13} color={selected ? '#FFFFFF' : t.tint} /> : null}
      <Text variant="label" className={selected ? 'text-accent-fg' : t.text}>
        {label}
      </Text>
      {onRemove ? (
        <Pressable accessibilityRole="button" onPress={onRemove} hitSlop={8}>
          <Icon name="close" size={13} color={selected ? '#FFFFFF' : t.tint} />
        </Pressable>
      ) : null}
    </Wrapper>
  );
}
