import { Image, type ImageSourcePropType, Pressable, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Icon } from './icon';
import { Text } from './text';

/**
 * The kit's photo card: a photograph with a dark gradient rising from the bottom, a small tag in
 * the corner, a title and one line of meta over the photo, and an orange play button. On Danas it
 * carries the main exercise of the session — the one thing the day is about.
 *
 * Without a photograph the card is a surface; the gradient still draws so the text sits the same.
 */
export interface PhotoCardProps {
  source?: ImageSourcePropType | undefined;
  tag?: string;
  title: string;
  meta?: string;
  height?: number;
  /** The play button; without it the card has no button. */
  onPlay?: () => void;
  onPress?: () => void;
}

export function PhotoCard({
  source,
  tag,
  title,
  meta,
  height = 160,
  onPlay,
  onPress,
}: PhotoCardProps) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper
      {...(onPress ? { onPress, accessibilityRole: 'button' as const } : {})}
      className="overflow-hidden rounded-xl bg-surface"
      style={{ height }}
    >
      {source ? (
        <Image
          source={source}
          resizeMode="cover"
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        />
      ) : null}
      <Svg
        width="100%"
        height="100%"
        pointerEvents="none"
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        <Defs>
          <LinearGradient id="photo-card-scrim" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#111214" stopOpacity={0.15} />
            <Stop offset="0.45" stopColor="#111214" stopOpacity={0.35} />
            <Stop offset="1" stopColor="#111214" stopOpacity={0.92} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#photo-card-scrim)" />
      </Svg>

      {tag ? (
        <View className="absolute top-3 left-3 rounded-[9px] bg-accent px-2.5 py-1">
          <Text variant="caption" style={{ color: '#FFFFFF' }}>
            {tag}
          </Text>
        </View>
      ) : null}

      <View className="absolute right-4 bottom-4 left-4 flex-row items-end gap-3">
        <View className="flex-1 gap-0.5">
          <Text variant="subheading" style={{ color: '#FFFFFF' }} numberOfLines={2}>
            {title}
          </Text>
          {meta ? (
            <Text variant="bodySm" style={{ color: 'rgba(255,255,255,0.82)' }} numberOfLines={1}>
              {meta}
            </Text>
          ) : null}
        </View>
        {onPlay ? (
          <Pressable
            accessibilityRole="button"
            onPress={onPlay}
            className="h-12 w-12 items-center justify-center rounded-row bg-accent active:opacity-80"
          >
            <Icon name="play" size={20} color="#FFFFFF" />
          </Pressable>
        ) : null}
      </View>
    </Wrapper>
  );
}
