import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { Text } from './text';

export type BannerTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

/**
 * The kit's notification message, which on Danas is the row of things the athlete owes an answer
 * to: the pain question, the deload proposal, the gate reminder, the finished plan.
 *
 * Tone is the meaning, never the volume. `danger` is a red flag standing, not a failed request;
 * `warning` is the body asking for a lighter week. Nothing here is an alarm — document 09 §11 is
 * explicit that the app states the situation and leaves the decision to the athlete.
 */
const TONES: Record<
  BannerTone,
  { box: string; icon: keyof typeof Feather.glyphMap; tint: string }
> = {
  info: { box: 'bg-info-soft border-info', icon: 'info', tint: '#3B82F6' },
  success: { box: 'bg-success-soft border-success', icon: 'check-circle', tint: '#84CC16' },
  warning: { box: 'bg-warning-soft border-warning', icon: 'alert-triangle', tint: '#EAB308' },
  danger: { box: 'bg-danger-soft border-danger', icon: 'alert-octagon', tint: '#EF4444' },
  neutral: { box: 'bg-surface border-line', icon: 'circle', tint: '#81858D' },
};

export interface BannerProps {
  tone?: BannerTone;
  title: string;
  /** One sentence at most: the banner says what stands, the screen behind it says why. */
  detail?: string;
  action?: { label: string; onPress: () => void };
  onDismiss?: () => void;
}

export function Banner({ tone = 'neutral', title, detail, action, onDismiss }: BannerProps) {
  const t = TONES[tone];

  return (
    <View className={`${t.box} flex-row items-start gap-3 rounded-lg border px-4 py-3`}>
      <Feather name={t.icon} size={18} color={t.tint} style={{ marginTop: 2 }} />

      <View className="flex-1 gap-0.5">
        <Text variant="label">{title}</Text>
        {detail ? <Text variant="bodySm">{detail}</Text> : null}
      </View>

      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          className="rounded-pill bg-ink px-3 py-1.5 active:opacity-80"
        >
          <Text variant="caption" className="text-bg normal-case">
            {action.label}
          </Text>
        </Pressable>
      ) : null}

      {onDismiss ? (
        <Pressable accessibilityRole="button" onPress={onDismiss} hitSlop={8} className="pt-0.5">
          <Feather name="x" size={16} color={t.tint} />
        </Pressable>
      ) : null}
    </View>
  );
}
