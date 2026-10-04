import { cssInterop } from 'nativewind';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

/**
 * Every role in the kit's type scale, named for what it does rather than how big it is. `readout`
 * is the one that matters in the gym: the weight and the reps, read at arm's length.
 *
 * Weights follow the kit's layers: subheadings and labels are Bold, not SemiBold, and captions keep
 * their case — the kit never sets running text in capitals.
 */
export type TextVariant =
  | 'readout'
  | 'display'
  | 'title'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodySm'
  | 'label'
  | 'caption';

const VARIANTS: Record<TextVariant, string> = {
  readout: 'font-display text-readout text-ink',
  display: 'font-display text-display text-ink',
  title: 'font-bold text-2xl text-ink',
  heading: 'font-bold text-xl text-ink',
  subheading: 'font-bold text-md text-ink',
  body: 'font-sans text-base text-ink',
  bodySm: 'font-sans text-sm text-muted',
  label: 'font-bold text-label text-ink',
  caption: 'font-medium text-caption text-subtle',
};

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  className?: string;
  /** Numbers that line up in a column must not shift as digits change. */
  tabular?: boolean;
}

/**
 * The kit's negative tracking, set in points per variant. It is also in the Tailwind preset, but
 * a wrapped title on the device showed the class path does not always carry it through; a style
 * does, every time, and the measurement stays in one place per size.
 */
const TRACKING: Record<TextVariant, number> = {
  readout: -2,
  display: -1.8,
  title: -1,
  heading: -0.8,
  subheading: -0.5,
  body: -0.3,
  bodySm: -0.2,
  label: -0.2,
  caption: -0.15,
};

export function Text({ variant = 'body', tabular, className, style, ...rest }: TextProps) {
  return (
    <RNText
      className={`${VARIANTS[variant]} ${className ?? ''}`}
      style={[
        { letterSpacing: TRACKING[variant] },
        tabular ? { fontVariant: ['tabular-nums'] } : null,
        style,
      ]}
      {...rest}
    />
  );
}

cssInterop(RNText, { className: 'style' });
