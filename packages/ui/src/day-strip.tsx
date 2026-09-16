import { Pressable, ScrollView, View } from 'react-native';
import { Text } from './text';

/** What a day can be. Order matters: a day is at most one of these. */
export type DayState = 'done' | 'planned' | 'missed' | 'abandoned' | 'rest';

export interface DayStripDay {
  /** ISO date, used as the key and the value handed back. */
  date: string;
  /** Two letters, already localised: „pon", „uto". */
  weekday: string;
  day: number;
  state: DayState;
  /** Session id from the plan, when there is one: A, Z, B, R, C. */
  session?: string;
}

/**
 * The week as a row you can scroll: which day you are on, what each day was, and what is coming.
 * The kit's version is a strip of pills with a dot under each; the dot is where the state lives,
 * because filling the pill itself would fight with "today".
 *
 * The selected pill is filled, but it **keeps its own dot**: a selected day that dropped its state
 * would hide exactly the thing being looked at — you would tap Thursday to see it was missed and
 * the mark saying so would vanish. On the filled pill the dot gets a ring so any colour reads.
 */
export interface DayStripProps {
  days: readonly DayStripDay[];
  selected: string;
  onSelect: (date: string) => void;
}

const DOT: Record<DayState, string> = {
  done: 'bg-success',
  planned: 'bg-subtle',
  missed: 'bg-danger',
  abandoned: 'bg-warning',
  rest: 'bg-transparent',
};

export function DayStrip({ days, selected, onSelect }: DayStripProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8 }}
    >
      {days.map((d) => {
        const on = d.date === selected;
        return (
          <Pressable
            key={d.date}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${d.weekday} ${d.day}${d.session ? `, sesija ${d.session}` : ''}`}
            onPress={() => onSelect(d.date)}
            className={`h-[72px] w-14 items-center justify-center gap-1 rounded-control ${
              on ? 'bg-accent' : 'bg-surface active:opacity-80'
            }`}
          >
            <Text variant="caption" className={on ? 'text-accent-fg' : 'text-subtle'}>
              {d.weekday}
            </Text>
            <Text variant="subheading" tabular className={on ? 'text-accent-fg' : 'text-ink'}>
              {String(d.day)}
            </Text>
            {d.state === 'rest' ? (
              <View className="h-3 w-3" />
            ) : on ? (
              // On the filled pill the dot sits on a light disc, so red on orange still reads.
              <View className="h-3 w-3 items-center justify-center rounded-pill bg-accent-fg">
                <View className={`h-1.5 w-1.5 rounded-pill ${DOT[d.state]}`} />
              </View>
            ) : (
              <View className={`h-1.5 w-1.5 rounded-pill ${DOT[d.state]}`} />
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
