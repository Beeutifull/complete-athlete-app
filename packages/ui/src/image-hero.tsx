import type { ReactNode } from 'react';
import { type ImageSourcePropType, Pressable, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Icon } from './icon';
import { useLabels } from './labels';
import { Mark } from './mark';
import { Text } from './text';

/**
 * A photograph with words on it.
 *
 * Everything hard about this component is the **scrim** — the darkening between the photo and the
 * text. Get it wrong and the app has a class of bug that never reproduces: one exercise photo is
 * bright at the bottom, the weight is unreadable, and it only happens on that one exercise.
 *
 * Three things make it reliable.
 *
 * **It is eased, not linear.** A two-stop gradient bands visibly on an OLED screen — you see the
 * steps. The five stops below approximate a cubic ease, so the photo fades into the dark instead
 * of stepping into it.
 *
 * **It reaches higher than the text.** The bottom scrim covers 62 % of the hero, far more than the
 * text needs, because a title can wrap to two lines and a photo can be bright exactly there.
 *
 * **There is a second one at the top.** The back button is a 24 pt icon on an unknown photo; the
 * small top scrim is what keeps it from vanishing against a bright sky.
 *
 * The text on a hero is always white and the icons always white, in both themes. A full-bleed
 * photograph is its own context — the screen does not become light because the phone is in light
 * mode, any more than a video player does.
 *
 * The image is React Native's own `Image`, which means this works in Storybook without a native
 * build. When caching and blur-up placeholders start to matter — 100+ photographs on a phone —
 * this is the one line to change to `expo-image`, and nothing above it needs to know.
 */
export interface ImageHeroProps {
  source: ImageSourcePropType;
  /** Fixed height in points; omitted, the hero fills whatever box it is given. */
  height?: number;
  /** The line above the title: „Vežba 1 od 6", „Četvrtak · 17. septembar". */
  eyebrow?: string;
  /**
   * A pill reads as a category — „Trčanje", „Vežba 3 od 6". Context that is not a category, like a
   * date, gets `plain`: drawing a box around today's date invites you to tap it.
   */
  eyebrowAs?: 'pill' | 'plain';
  title: string;
  /**
   * The app's mark above the title, for the entry screens only. The kit puts its logo centred over
   * the sign-in photo; the mark is the one place the app introduces itself.
   */
  mark?: boolean;
  /** Title size. `display` for a session, `title` for an entry screen where a form follows. */
  titleSize?: 'display' | 'title';
  /** One quiet line under the title — the prescription, the section, the equipment. */
  meta?: string;
  /**
   * The parent's scroll offset. With it the photograph drifts at a third of the scroll speed and
   * stretches on overscroll — the panel is in front, the photo is behind; depth, not decoration.
   */
  scrollY?: SharedValue<number> | undefined;
  onBack?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  /** Docked below the title, inside the safe zone: a progress bar, a button, a set row. */
  children?: ReactNode;
  /**
   * How dark the bottom of the scrim goes, 0–1. The default survives a white gym wall; lower it
   * only for a photograph that is already dark where the text sits.
   */
  scrim?: number;
  /** Padding at the top, for the status bar. The screen passes its safe-area inset. */
  insetTop?: number;
}

/**
 * The curve, as fractions of the scrim's own height.
 *
 * It is **not** a straight ramp to the bottom edge, which was the first attempt and is what most
 * of these look like. A straight ramp puts its darkest point where nothing is written and only
 * ~60 % darkness where the title actually sits — fine over a night photo, unreadable over a bright
 * one. So the fade does its work in the upper two thirds and then holds flat: by 72 % down the
 * scrim, every pixel under the text is at full strength, whatever the photograph does there.
 *
 * Seven stops rather than two, because a two-stop gradient bands visibly on an OLED screen.
 */
const EASE: readonly [number, number][] = [
  [0, 0],
  [0.2, 0.1],
  [0.35, 0.3],
  [0.5, 0.62],
  [0.62, 0.88],
  [0.72, 1],
  [1, 1],
];

/**
 * How much of the hero each scrim covers. The bottom one is deliberately much taller than the
 * text: the flat part has to start above the pill, and the pill moves when a title wraps.
 */
const BOTTOM_SCRIM = 0.7;
const TOP_SCRIM = 0.22;

function Scrim({ from, opacity }: { from: 'top' | 'bottom'; opacity: number }) {
  const id = `scrim-${from}`;
  // Flipping the top scrim means mirroring the offsets, which also reverses their order. SVG
  // requires stops in ascending offset order — Chrome tolerates descending, CoreGraphics does not,
  // so the reverse() is what keeps the phone and Storybook showing the same thing.
  const stops =
    from === 'bottom' ? EASE : [...EASE].reverse().map(([o, a]) => [1 - o, a] as [number, number]);
  // width/height must be props, not style: react-native-svg writes them as SVG attributes, and
  // without them the element falls back to the SVG default of 300 × 150 — a hard dark rectangle in
  // the corner rather than a scrim. It type-checks and it renders; only looking at it catches this.
  return (
    <Svg width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {stops.map(([offset, alpha]) => (
            <Stop key={offset} offset={offset} stopColor="#111214" stopOpacity={alpha * opacity} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

/** A control that has to stay visible on top of an unknown photograph. */
function GlassButton({
  icon,
  label,
  onPress,
}: {
  icon: 'back' | 'forward';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={10}
      className="h-11 w-11 items-center justify-center rounded-full active:opacity-70"
      style={{ backgroundColor: 'rgba(17,18,20,0.38)' }}
    >
      <Icon name={icon} size={22} color="#FFFFFF" />
    </Pressable>
  );
}

export function ImageHero({
  source,
  height,
  eyebrow,
  eyebrowAs = 'pill',
  title,
  mark,
  titleSize = 'display',
  meta,
  scrollY,
  onBack,
  onPrev,
  onNext,
  children,
  scrim = 0.88,
  insetTop = 0,
}: ImageHeroProps) {
  const L = useLabels();
  const parallax = useAnimatedStyle(() => {
    const y = scrollY?.value ?? 0;
    return {
      transform: [
        { translateY: interpolate(y, [-200, 0, 400], [-100, 0, 130], Extrapolation.CLAMP) },
        { scale: interpolate(y, [-200, 0], [1.4, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <View
      className={height === undefined ? 'flex-1 overflow-hidden' : 'overflow-hidden'}
      style={height === undefined ? undefined : { height }}
    >
      {/* Sized as 100 % × 100 %, not by its four edges. For a bundled photograph React Native puts
          the file's own pixel size into the style as width and height *before* ours, and edges
          alone do not override that — so a 736 × 1600 photo was laid out at 736 × 1600 points,
          anchored top-left, and looked zoomed in three times. Remote images carry no intrinsic
          size, which is why the placeholder photos never showed this. Percentages win over the
          intrinsic numbers; the edges do not. */}
      <Animated.Image
        source={source}
        resizeMode="cover"
        style={[{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }, parallax]}
      />

      {/* Two scrims, sized as fractions of the hero so they scale with it. */}
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: 0, right: 0, top: 0, height: `${TOP_SCRIM * 100}%` }}
      >
        <Scrim from="top" opacity={0.55} />
      </View>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: `${BOTTOM_SCRIM * 100}%`,
        }}
      >
        <Scrim from="bottom" opacity={scrim} />
      </View>

      {onBack ? (
        <View style={{ position: 'absolute', left: 16, top: insetTop + 12 }}>
          <GlassButton icon="back" label={L.back} onPress={onBack} />
        </View>
      ) : null}

      {/* Paging arrows sit on the vertical middle, clear of both the face and the text. */}
      {onPrev ? (
        <View style={{ position: 'absolute', left: 8, top: '46%' }}>
          <GlassButton icon="back" label={L.previous} onPress={onPrev} />
        </View>
      ) : null}
      {onNext ? (
        <View style={{ position: 'absolute', right: 8, top: '46%' }}>
          <GlassButton icon="forward" label={L.next} onPress={onNext} />
        </View>
      ) : null}

      <View className="flex-1 justify-end px-gutter pb-6">
        {eyebrow ? (
          eyebrowAs === 'pill' ? (
            <View className="mb-3 self-center rounded-full border px-4 py-1.5" style={PILL}>
              <Text variant="bodySm" style={WHITE}>
                {eyebrow}
              </Text>
            </View>
          ) : (
            <Text variant="caption" className="mb-1 text-center" style={DIM}>
              {eyebrow}
            </Text>
          )
        ) : null}

        {mark ? (
          <View className="mb-3 self-center">
            <Mark size={40} />
          </View>
        ) : null}

        <Text variant={titleSize} className="text-center" style={WHITE}>
          {title}
        </Text>

        {meta ? (
          <Text variant="body" tabular className="mt-1 text-center" style={DIM}>
            {meta}
          </Text>
        ) : null}

        {children ? <View className="mt-5">{children}</View> : null}
      </View>
    </View>
  );
}

const WHITE = { color: '#FFFFFF' } as const;
const DIM = { color: 'rgba(255,255,255,0.82)' } as const;
const PILL = { borderColor: 'rgba(255,255,255,0.55)' } as const;
