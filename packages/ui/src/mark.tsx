import { View } from 'react-native';

/**
 * The app's mark: a loaded bar, seen from the end.
 *
 * Three bars inside a rounded square — the outer two are the plates, the middle one the sleeve.
 * It is drawn rather than drawn-in: an icon file would be one more thing to keep in step with the
 * palette, and this one takes the accent from the theme like everything else.
 *
 * It appears where the app introduces itself — the entry screens and the app icon — and nowhere
 * else. A mark repeated on every screen stops being a mark and becomes decoration.
 */
export interface MarkProps {
  size?: number;
  /** On a surface that is already the accent, the mark inverts instead of disappearing. */
  inverted?: boolean;
}

export function Mark({ size = 56, inverted }: MarkProps) {
  const bar = size * 0.52;
  const thick = Math.max(2, size * 0.1);
  const gap = Math.max(2, size * 0.07);

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel="Complete Athlete"
      className={`items-center justify-center ${inverted ? 'bg-bg' : 'bg-accent'}`}
      style={{ width: size, height: size, borderRadius: size * 0.28, gap }}
    >
      <View
        className={inverted ? 'bg-accent' : 'bg-accent-fg'}
        style={{ width: bar * 0.62, height: thick, borderRadius: thick }}
      />
      <View
        className={inverted ? 'bg-accent' : 'bg-accent-fg'}
        style={{ width: bar, height: thick, borderRadius: thick }}
      />
      <View
        className={inverted ? 'bg-accent' : 'bg-accent-fg'}
        style={{ width: bar * 0.62, height: thick, borderRadius: thick }}
      />
    </View>
  );
}
