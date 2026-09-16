import { Pressable, View } from 'react-native';
import { Icon } from './icon';
import { Text } from './text';

/**
 * The line that starts a group: what the group is, and at most one thing to do with it. The kit
 * puts the action on the right as plain text, never as a button — a section header is a label, and
 * a button here would compete with the screen's real action.
 */
export interface SectionHeaderProps {
  title: string;
  /** A fact about the group, not a description: "18 serija", "od 14. septembra". */
  meta?: string;
  action?: { label: string; onPress: () => void };
}

export function SectionHeader({ title, meta, action }: SectionHeaderProps) {
  return (
    <View className="flex-row items-baseline justify-between gap-3 py-2">
      <View className="flex-1 flex-row items-baseline gap-2">
        <Text variant="caption">{title}</Text>
        {meta ? (
          <Text variant="caption" className="normal-case text-subtle">
            {meta}
          </Text>
        ) : null}
      </View>
      {action ? (
        <Pressable accessibilityRole="button" onPress={action.onPress} hitSlop={8}>
          <View className="flex-row items-center gap-1">
            <Text variant="label" className="text-accent">
              {action.label}
            </Text>
            <Icon name="chevron" size={14} color="#F97316" />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}
