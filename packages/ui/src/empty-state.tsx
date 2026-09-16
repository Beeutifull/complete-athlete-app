import { View } from 'react-native';
import { Button } from './button';
import { Icon, type IconName } from './icon';
import { Text } from './text';

/**
 * An empty screen is a result, not a failure. Document 14 §9 rules out grading, and that applies
 * here too: „nedovoljno merenja" says what is missing, never „premalo si radio".
 *
 * Every empty state owes one way forward. If there is genuinely nothing to do, it says that in a
 * sentence rather than leaving the athlete looking at a blank page.
 */
export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  detail?: string;
  action?: { label: string; onPress: () => void };
}

export function EmptyState({ icon = 'pending', title, detail, action }: EmptyStateProps) {
  return (
    <View className="items-center gap-3 rounded-control bg-surface px-6 py-10">
      <Icon name={icon} size={28} color="#81858D" />
      <Text variant="subheading" className="text-center">
        {title}
      </Text>
      {detail ? (
        <Text variant="bodySm" className="max-w-[40ch] text-center">
          {detail}
        </Text>
      ) : null}
      {action ? (
        <View className="mt-2 w-full">
          <Button label={action.label} onPress={action.onPress} size="md" />
        </View>
      ) : null}
    </View>
  );
}
