import { View } from 'react-native';
import { Icon, type IconName } from './icon';
import { Text } from './text';

/**
 * A filled tile with one number: the kit's result card. Orange for the headline number, blue for
 * information, green for something achieved, dark for the rest of a set. Two to a row.
 *
 * The note under the number says where it came from („rampa · 82,5 × 6 · RPE 7,5") — document 14
 * §9: every number on a result screen carries its source, none carries a grade.
 */
export type MetricTone = 'accent' | 'info' | 'success' | 'dark';

export interface MetricTileProps {
  label: string;
  value: string;
  unit?: string;
  note?: string;
  icon?: IconName;
  tone?: MetricTone;
}

const TONE: Record<MetricTone, { box: string; ink: string; soft: string }> = {
  accent: { box: 'bg-accent', ink: '#FFFFFF', soft: 'rgba(255,255,255,0.75)' },
  info: { box: 'bg-info', ink: '#FFFFFF', soft: 'rgba(255,255,255,0.75)' },
  success: { box: 'bg-success', ink: '#111214', soft: 'rgba(17,18,20,0.7)' },
  dark: { box: 'bg-surface', ink: '#F3F3F4', soft: '#81858D' },
};

export function MetricTile({ label, value, unit, note, icon, tone = 'dark' }: MetricTileProps) {
  const t = TONE[tone];
  return (
    <View className={`min-h-[148px] flex-1 justify-between rounded-xl p-4 ${t.box}`}>
      <View className="flex-row items-center justify-between gap-2">
        {icon ? <Icon name={icon} size={18} color={t.soft} /> : <View />}
        <Text variant="caption" style={{ color: t.soft }} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <View className="gap-1 pt-6">
        <View className="flex-row items-baseline gap-1.5">
          <Text variant="heading" tabular style={{ color: t.ink }}>
            {value}
          </Text>
          {unit ? (
            <Text variant="bodySm" style={{ color: t.soft }}>
              {unit}
            </Text>
          ) : null}
        </View>
        {note ? (
          <Text variant="caption" style={{ color: t.soft }} numberOfLines={2}>
            {note}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
