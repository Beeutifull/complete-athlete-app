import { Pressable, View } from 'react-native';
import { formatKg } from './format';
import { Icon } from './icon';
import { useLabels } from './labels';
import { Text } from './text';

/** How well a substitute stands in for the planned exercise (document 09 §7, §8). */
export type SubstitutionGrade = 'full' | 'partial' | 'fallback';

const GRADE: Record<SubstitutionGrade, { tint: string; box: string }> = {
  full: { tint: '#84CC16', box: 'bg-success-soft' },
  partial: { tint: '#EAB308', box: 'bg-warning-soft' },
  fallback: { tint: '#81858D', box: 'bg-surface' },
};

export interface SubstituteOption {
  exerciseId: string;
  /** Already localised through `exerciseName()`. */
  name: string;
  grade: SubstitutionGrade;
  /** What the engine would put on the bar for this one. */
  kg?: number | undefined;
  /** Why this one is unavailable, when it is: missing equipment, the same painful joint. */
  unavailable?: string | undefined;
}

/**
 * The alternatives for one slot, **from the plan** — never from a search. The programme decided
 * what may stand in for a squat; the app only filters and orders. Anything else would let an
 * exercise into a session that nobody judged against the athlete's knee.
 *
 * The grade is stated with its cost, because „delimična" means something concrete: the week stops
 * counting towards the skill's exit. An athlete who is not told that will pick it every time.
 */
export interface SubstituteListProps {
  /** Why we are choosing at all — shown as the two buttons at the top of the sheet. */
  reason?: 'pain' | 'equipment';
  options: readonly SubstituteOption[];
  selected?: string | undefined;
  onSelect: (exerciseId: string) => void;
}

export function SubstituteList({ reason, options, selected, onSelect }: SubstituteListProps) {
  const L = useLabels();
  const GRADE_TEXT: Record<SubstitutionGrade, { label: string; cost?: string }> = {
    full: { label: L.gradeFull },
    partial: { label: L.gradePartial, cost: L.costPartial },
    fallback: { label: L.gradeFallback, cost: L.costFallback },
  };
  if (options.length === 0) {
    return (
      <View className="gap-2 rounded-control bg-surface p-4">
        <Text variant="body" className="font-semibold">
          {L.noSubstitute}
        </Text>
        <Text variant="bodySm">{L.noSubstituteDetail}</Text>
      </View>
    );
  }

  return (
    <View className="gap-2">
      {reason ? (
        <Text variant="caption">
          {reason === 'pain' ? L.substituteForPain : L.substituteForEquipment}
        </Text>
      ) : null}

      {options.map((o) => {
        const g = GRADE[o.grade];
        const gt = GRADE_TEXT[o.grade];
        const on = o.exerciseId === selected;
        const off = o.unavailable !== undefined;

        return (
          <Pressable
            key={o.exerciseId}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, disabled: off }}
            accessibilityLabel={`${o.name}, ${gt.label}`}
            disabled={off}
            onPress={() => onSelect(o.exerciseId)}
            className={`gap-2 rounded-control border p-3 ${
              on ? 'border-accent bg-raised' : 'border-transparent bg-surface'
            } ${off ? 'opacity-40' : 'active:opacity-80'}`}
          >
            <View className="flex-row items-center gap-3">
              <View className="flex-1 gap-0.5">
                <Text variant="body" className="font-semibold">
                  {o.name}
                </Text>
                {o.kg !== undefined ? (
                  <Text variant="bodySm" tabular>
                    {`${L.suggested}: ${formatKg(o.kg)} kg`}
                  </Text>
                ) : null}
              </View>

              <View className={`rounded-sm px-2.5 py-1 ${g.box}`}>
                <Text variant="caption" className="normal-case" style={{ color: g.tint }}>
                  {gt.label}
                </Text>
              </View>

              {on ? <Icon name="done" size={18} color="#F97316" /> : null}
            </View>

            {off ? (
              <Text variant="caption" className="normal-case text-muted">
                {o.unavailable}
              </Text>
            ) : gt.cost ? (
              <Text variant="caption" className="normal-case text-muted">
                {gt.cost}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
