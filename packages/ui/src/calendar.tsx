import { Pressable, View } from 'react-native';
import { Icon } from './icon';
import { Text } from './text';

/**
 * One month, Monday first, for picking a date. Cells are 44 pt so a thumb hits them. A cell can
 * be selectable (bright), selected (orange), today (dot), past (dim) and can carry a short mark
 * under its number — a session letter, the way the plan's first week shows itself.
 *
 * The component knows nothing about plans: the caller says which dates count and what to write.
 */
export interface CalendarCell {
  selectable?: boolean;
  mark?: string;
  /** Dot under the number, for today. */
  dot?: boolean;
  past?: boolean;
  /** Part of the highlighted span (the plan's first week). */
  span?: boolean;
}

export interface CalendarProps {
  title: string;
  weekdayLabels: readonly string[];
  /** Rows of ISO dates; null pads the grid. */
  grid: readonly (readonly (string | null)[])[];
  cells: Record<string, CalendarCell>;
  selected?: string;
  onSelect: (iso: string) => void;
  onPrev?: (() => void) | undefined;
  onNext?: (() => void) | undefined;
  legend?: readonly { color: string; label: string }[];
}

const WEEK_SLOTS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export function Calendar({
  title,
  weekdayLabels,
  grid,
  cells,
  selected,
  onSelect,
  onPrev,
  onNext,
  legend,
}: CalendarProps) {
  return (
    <View className="gap-3 rounded-xl bg-surface p-4">
      <View className="flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          onPress={onPrev}
          disabled={!onPrev}
          className={`h-9 w-9 items-center justify-center rounded-sm bg-raised ${onPrev ? 'active:opacity-70' : 'opacity-30'}`}
        >
          <Icon name="back" size={16} color="#F3F3F4" />
        </Pressable>
        <Text variant="subheading">{title}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={onNext}
          disabled={!onNext}
          className={`h-9 w-9 items-center justify-center rounded-sm bg-raised ${onNext ? 'active:opacity-70' : 'opacity-30'}`}
        >
          <Icon name="forward" size={16} color="#F3F3F4" />
        </Pressable>
      </View>

      <View className="flex-row" style={{ gap: 5 }}>
        {WEEK_SLOTS.map((slot, i) => (
          <Text key={slot} variant="caption" className="flex-1 text-center">
            {weekdayLabels[i] ?? ''}
          </Text>
        ))}
      </View>

      <View className="gap-1.5">
        {grid.map((row, r) => (
          <View key={String(r)} className="flex-row" style={{ gap: 5 }}>
            {row.map((iso, c) => {
              // Padding cells have no date; the weekday slot is the only stable identity they have.
              if (!iso)
                return <View key={WEEK_SLOTS[c]} className="flex-1" style={{ height: 44 }} />;
              const cell = cells[iso] ?? {};
              const on = iso === selected;
              return (
                <Pressable
                  key={iso}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on, disabled: !cell.selectable }}
                  disabled={!cell.selectable}
                  onPress={() => onSelect(iso)}
                  className={`flex-1 items-center justify-center rounded-sm ${
                    on ? 'bg-accent' : cell.span ? 'bg-raised' : cell.selectable ? 'bg-raised' : ''
                  } ${cell.selectable ? 'active:opacity-80' : ''}`}
                  style={{ height: 44, gap: 1 }}
                >
                  <Text
                    variant="label"
                    tabular
                    style={{
                      color: on
                        ? '#FFFFFF'
                        : cell.past
                          ? '#50535B'
                          : cell.selectable
                            ? '#F3F3F4'
                            : '#81858D',
                    }}
                  >
                    {String(Number(iso.slice(8, 10)))}
                  </Text>
                  {cell.mark ? (
                    <Text
                      variant="caption"
                      style={{ color: on ? '#FFFFFF' : '#F97316', fontSize: 10, lineHeight: 12 }}
                    >
                      {cell.mark}
                    </Text>
                  ) : cell.dot ? (
                    <View className="h-1 w-1 rounded-pill bg-info" />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {legend ? (
        <View className="flex-row flex-wrap" style={{ gap: 14 }}>
          {legend.map((l) => (
            <View key={l.label} className="flex-row items-center gap-1.5">
              <View className="h-2 w-2 rounded-pill" style={{ backgroundColor: l.color }} />
              <Text variant="caption">{l.label}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
