import { Modal, Pressable, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { Icon } from './icon';
import { useLabels } from './labels';
import { DURATION, SPRING_ARRIVE } from './motion';
import { Text } from './text';

/**
 * What slides up from the bottom: the pain report, the deload proposal, the answer to a question.
 * A sheet is for something that **interrupts** the screen but belongs to it — a decision the
 * athlete owes an answer to right now.
 *
 * Built on the platform's own modal rather than a gesture library: the content here is short and
 * the only gesture that matters is dismissing, which the backdrop already gives.
 */
export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  /** Sheets that must be answered do not close on a backdrop tap — a red flag is not dismissible. */
  dismissible?: boolean;
  children?: React.ReactNode;
}

export function Sheet({ open, onClose, title, dismissible = true, children }: SheetProps) {
  const L = useLabels();
  return (
    <Modal
      visible={open}
      transparent
      animationType="none"
      onRequestClose={dismissible ? onClose : undefined}
    >
      <Animated.View entering={FadeIn.duration(DURATION.short)} className="flex-1 bg-black/60">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={L.close}
          disabled={!dismissible}
          onPress={dismissible ? onClose : undefined}
          className="flex-1 justify-end"
        >
          {/* A press inside the sheet must not reach the backdrop behind it. */}
          <Animated.View
            entering={SlideInDown.springify()
              .damping(SPRING_ARRIVE.damping ?? 22)
              .stiffness(SPRING_ARRIVE.stiffness ?? 200)}
          >
            <Pressable onPress={() => {}} className="rounded-t-xl bg-bg px-gutter pb-8 pt-3">
              <View className="mb-4 h-1 w-10 self-center rounded-pill bg-line" />

              {title ? (
                <View className="mb-4 flex-row items-center justify-between gap-3">
                  <Text variant="subheading" className="flex-1">
                    {title}
                  </Text>
                  {dismissible ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Zatvori"
                      onPress={onClose}
                      hitSlop={8}
                    >
                      <Icon name="close" size={20} color="#81858D" />
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              {children}
            </Pressable>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </Modal>
  );
}
