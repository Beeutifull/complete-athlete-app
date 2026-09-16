import { cssInterop } from 'nativewind';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

/**
 * Every role in the kit's type scale, named for what it does rather than how big it is. `readout`
 * is the one that matters in the gym: the weight and the reps, read at arm's length.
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
  subheading: 'font-semibold text-md text-ink',
  body: 'font-sans text-base text-ink',
  bodySm: 'font-sans text-sm text-muted',
  label: 'font-semibold text-label text-ink',
  caption: 'font-medium text-caption text-subtle uppercase',
};

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  className?: string;
  /** Numbers that line up in a column must not shift as digits change. */
  tabular?: boolean;
}

export function Text({ variant = 'body', tabular, className, style, ...rest }: TextProps) {
  return (
    <RNText
      className={`${VARIANTS[variant]} ${className ?? ''}`}
      style={[tabular ? { fontVariant: ['tabular-nums'] } : null, style]}
      {...rest}
    />
  );
}

cssInterop(RNText, { className: 'style' });
