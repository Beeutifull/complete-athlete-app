import { View } from 'react-native';
import { Icon, type IconName } from './icon';

/**
 * The coloured square with a white glyph in it. Every list in the reference has one at the start
 * of each row, and it is the single cheapest thing that makes a screen stop looking like a form.
 *
 * The colour names a **kind**, never a state. Strength is orange wherever strength appears; it
 * does not turn green when a session is finished, because then two rows in the same list would
 * disagree about what orange means. States are said with the mark on the right of the row.
 *
 * All seven tones come from the kit's 50 step, which is the one weighted for white text on top.
 */
export type TileTone = 'accent' | 'blue' | 'green' | 'purple' | 'red' | 'yellow' | 'neutral';

export type TileSize = 'sm' | 'md' | 'lg';

const TONE: Record<TileTone, string> = {
  accent: 'bg-orange-50',
  blue: 'bg-blue-50',
  green: 'bg-green-50',
  purple: 'bg-purple-50',
  red: 'bg-red-50',
  yellow: 'bg-yellow-50',
  neutral: 'bg-raised',
};

/** Glyph colour per tone. Yellow at the 50 step is too bright to carry white. */
const GLYPH: Record<TileTone, string> = {
  accent: '#FFFFFF',
  blue: '#FFFFFF',
  green: '#FFFFFF',
  purple: '#FFFFFF',
  red: '#FFFFFF',
  yellow: '#111214',
  neutral: '#F3F3F4',
};

const SIZE: Record<TileSize, { box: string; glyph: number }> = {
  sm: { box: 'h-9 w-9 rounded-sm', glyph: 16 },
  md: { box: 'h-12 w-12 rounded-row', glyph: 20 },
  lg: { box: 'h-14 w-14 rounded-control', glyph: 24 },
};

export interface TileProps {
  icon: IconName;
  tone?: TileTone;
  size?: TileSize;
}

export function Tile({ icon, tone = 'neutral', size = 'md' }: TileProps) {
  const s = SIZE[size];
  return (
    <View className={`items-center justify-center ${s.box} ${TONE[tone]}`}>
      <Icon name={icon} size={s.glyph} color={GLYPH[tone]} />
    </View>
  );
}
