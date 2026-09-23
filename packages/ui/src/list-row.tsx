import { Image, type ImageSourcePropType, View } from 'react-native';
import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';
import { Tile, type TileTone } from './tile';

/**
 * The row every list in the app is made of: something square on the left, a title, a line of meta,
 * and something on the right — a chevron, a value, or a mark.
 *
 * The square is either a coloured tile or a photograph. A photograph wins whenever there is one,
 * because a thumbnail of the exercise identifies it faster than any glyph can; the tile is what
 * the row falls back to, and what settings and non-exercise lists use throughout.
 */
export interface ListRowProps {
  title: string;
  /** Short facts separated by a dot: "50 ponavljanja · 25 min". */
  meta?: string;
  icon?: IconName;
  /** Tile colour. Names a kind — strength, cardio, mobility — never a state. */
  tone?: TileTone;
  /** A thumbnail, used in place of the tile. */
  image?: ImageSourcePropType;
  value?: string;
  trailing?: 'chevron' | 'check' | 'none';
  /** A small pill over the thumbnail's bottom-left: „Novo", „Zamena". */
  badge?: string;
  onPress?: () => void;
  disabled?: boolean;
}

export function ListRow({
  title,
  meta,
  icon,
  tone = 'neutral',
  image,
  value,
  trailing = 'chevron',
  badge,
  onPress,
  disabled,
}: ListRowProps) {
  const Wrapper = onPress ? Press : View;
  // No tile and no thumbnail: a plain row — text on the page with a hairline under it, the way
  // the kit lists facts that are not things to open.
  const plain = !image && !icon;
  return (
    <Wrapper
      {...(onPress ? { onPress, accessibilityRole: 'button' as const, disabled } : {})}
      className={`min-h-control flex-row items-center gap-3 ${
        plain ? 'border-line border-b py-3' : 'rounded-row bg-surface p-3'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      {plain ? null : image ? (
        <View className="h-14 w-14 overflow-hidden rounded-row">
          <Image source={image} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          {badge ? (
            <View className="absolute bottom-1 left-1 rounded-sm bg-blue-50 px-1.5 py-0.5">
              <Text variant="caption" style={{ color: '#FFFFFF', fontSize: 9 }}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
      ) : (
        <Tile icon={icon ?? 'pending'} tone={tone} />
      )}

      <View className="flex-1 gap-0.5">
        <Text variant="body" className={plain ? '' : 'font-semibold'}>
          {title}
        </Text>
        {meta ? <Text variant="bodySm">{meta}</Text> : null}
      </View>

      {value ? (
        <Text variant="bodySm" tabular>
          {value}
        </Text>
      ) : null}
      {trailing === 'chevron' ? <Icon name="chevron" size={20} color="#81858D" /> : null}
      {trailing === 'check' ? <Icon name="done" size={20} color="#84CC16" /> : null}
    </Wrapper>
  );
}
