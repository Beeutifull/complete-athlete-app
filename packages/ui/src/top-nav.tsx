import { Pressable, View } from 'react-native';
import { Icon, type IconName } from './icon';
import { useLabels } from './labels';
import { ProgressBar, StepChip } from './progress';
import { Text } from './text';

/**
 * The bar a mode wears: a session, an assessment, signing in. Six shapes in the kit and all of
 * them are the same three slots — back, title, and one thing on the right.
 *
 * Tabs have no bar of their own: inside a tab the screen title is the first line of content, which
 * is why this only appears in modes.
 */
export interface TopNavProps {
  title?: string;
  onBack?: () => void;
  /** A position, not an action: „4 od 9". */
  step?: { step: number; total: number };
  /** A bar instead of a chip, when the steps are many and unnamed. */
  progress?: number;
  action?: { icon: IconName; label: string; onPress: () => void };
  /** Text action on the right, e.g. „Preskoči". */
  skip?: { label: string; onPress: () => void };
}

export function TopNav({ title, onBack, step, progress, action, skip }: TopNavProps) {
  const L = useLabels();
  return (
    <View className="gap-3 px-gutter py-2">
      <View className="h-12 flex-row items-center gap-3">
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={L.back}
            onPress={onBack}
            className="h-11 w-11 items-center justify-center rounded-sm bg-surface active:opacity-80"
          >
            <Icon name="back" size={20} color="#F3F3F4" />
          </Pressable>
        ) : null}

        {title ? (
          <Text variant="subheading" className="flex-1">
            {title}
          </Text>
        ) : (
          <View className="flex-1" />
        )}

        {step ? <StepChip step={step.step} total={step.total} /> : null}

        {skip ? (
          <Pressable accessibilityRole="button" onPress={skip.onPress} hitSlop={8}>
            <Text variant="label" className="text-muted">
              {skip.label}
            </Text>
          </Pressable>
        ) : null}

        {action ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={action.onPress}
            className="h-11 w-11 items-center justify-center rounded-sm bg-surface active:opacity-80"
          >
            <Icon name={action.icon} size={20} color="#F3F3F4" />
          </Pressable>
        ) : null}
      </View>

      {progress !== undefined ? <ProgressBar value={progress} /> : null}
    </View>
  );
}
