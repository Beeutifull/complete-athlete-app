import { Pressable, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { Button } from './button';
import { formatKg, formatRpe, type StepMode } from './format';
import { Icon } from './icon';
import { useLabels } from './labels';
import { DURATION } from './motion';
import { Press } from './press';
import { RpePicker } from './rpe-picker';
import { Text } from './text';
import { WeightStepper } from './weight-stepper';

/** What a set is right now. A set is exactly one of these. */
export type SetState = 'waiting' | 'open' | 'done' | 'skipped';

export interface SetValues {
  kg?: number | undefined;
  reps?: number | undefined;
  rpe?: number | undefined;
}

/**
 * The hottest component in the app: one set, in a list of sets, opening where it stands.
 *
 * Two taps when the session goes to plan — the plan already filled in the weight and the reps, so
 * the athlete confirms the RPE and presses once. Opening in place is the whole point: the set
 * above and the set below stay visible, so there is never a question of where you are.
 *
 * A done set stays open to correction. The engine re-judges from the logged numbers, so a weight
 * typed wrong is a wrong decision next week, not just a wrong row.
 */
export interface SetRowProps {
  index: number;
  state: SetState;
  /** What the plan asked for. Shown while waiting, and used as the starting point when opened. */
  planned: { kg?: number | undefined; reps?: number | undefined };
  /** What was logged. Present for `done`, and edited while `open`. */
  values?: SetValues;
  /** Target RPE from the slot, marked in the picker. */
  targetRpe?: { min?: number | undefined; max?: number | undefined } | undefined;
  stepMode?: StepMode;
  stepKg?: number | undefined;
  perSide?: boolean;
  onOpen?: () => void;
  onChange?: (values: SetValues) => void;
  onConfirm?: () => void;
  /** „Boli me" must be reachable from inside every set, not only from the session header. */
  onPain?: () => void;
  saving?: boolean;
}

const MARK: Record<SetState, { className: string; label: string }> = {
  waiting: { className: 'bg-subtle', label: 'čeka' },
  open: { className: 'bg-accent', label: 'otvorena' },
  done: { className: 'bg-success', label: 'urađena' },
  skipped: { className: 'bg-line', label: 'preskočena' },
};

export function SetRow({
  index,
  state,
  planned,
  values,
  targetRpe,
  stepMode = 'kg',
  stepKg,
  perSide,
  onOpen,
  onChange,
  onConfirm,
  onPain,
  saving,
}: SetRowProps) {
  const L = useLabels();
  const kg = values?.kg ?? planned.kg ?? 0;
  const reps = values?.reps ?? planned.reps ?? 0;

  if (state !== 'open') {
    const shownKg = values?.kg ?? planned.kg;
    const shownReps = values?.reps ?? planned.reps;
    const dim = state === 'waiting' || state === 'skipped';

    return (
      <Animated.View layout={LinearTransition.duration(DURATION.medium)}>
        <Press
          accessibilityRole="button"
          accessibilityLabel={`${L.set} ${index}`}
          onPress={onOpen}
          disabled={!onOpen}
          className="min-h-[52px] flex-row items-center gap-3 rounded-row px-3 py-2"
        >
          <Text variant="label" tabular className="w-5 text-subtle">
            {String(index)}
          </Text>

          <View className="flex-1 flex-row items-baseline gap-2">
            <Text variant="body" tabular className={dim ? 'text-muted' : 'font-semibold'}>
              {shownKg !== undefined
                ? `${formatKg(shownKg)} kg`
                : stepMode === 'none'
                  ? L.bodyweight
                  : '—'}
            </Text>
            <Text variant="bodySm">×</Text>
            <Text variant="body" tabular className={dim ? 'text-muted' : 'font-semibold'}>
              {shownReps !== undefined ? String(shownReps) : '—'}
            </Text>
            {perSide ? <Text variant="caption">{L.perSide}</Text> : null}
            {values?.rpe !== undefined ? (
              <Text variant="bodySm" tabular>
                {`RPE ${formatRpe(values.rpe)}`}
              </Text>
            ) : null}
          </View>

          {state === 'done' ? (
            <Icon name="done" size={18} color="#84CC16" />
          ) : (
            <View className={`h-2 w-2 rounded-pill ${MARK[state].className}`} />
          )}
        </Press>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      layout={LinearTransition.duration(DURATION.medium)}
      entering={FadeIn.duration(DURATION.short)}
      className="gap-3 rounded-xl border border-accent bg-raised p-3"
    >
      <View className="flex-row items-center justify-between">
        <Text variant="caption">{`${L.set} ${index}`}</Text>
        {onPain ? (
          <Pressable
            accessibilityRole="button"
            onPress={onPain}
            hitSlop={8}
            className="flex-row items-center gap-1.5 rounded-sm bg-danger-soft px-3 py-1.5 active:opacity-80"
          >
            <Icon name="pain" size={14} color="#EF4444" />
            <Text variant="label" className="text-danger">
              {L.painButton}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <WeightStepper
        value={kg}
        onChange={(next) => onChange?.({ ...values, kg: next })}
        {...(planned.kg !== undefined ? { planned: planned.kg } : {})}
        mode={stepMode}
        {...(stepKg !== undefined ? { stepKg } : {})}
      />

      <View className="h-control flex-row items-center rounded-control bg-surface">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Jedno ponavljanje manje"
          disabled={reps <= 0}
          onPress={() => onChange?.({ ...values, reps: Math.max(0, reps - 1) })}
          className={`h-full w-14 items-center justify-center ${reps <= 0 ? 'opacity-30' : 'active:opacity-60'}`}
        >
          <Icon name="minus" size={22} color="#F3F3F4" />
        </Pressable>
        <View className="flex-1 flex-row items-baseline justify-center gap-1">
          <Text variant="heading" tabular>
            {String(reps)}
          </Text>
          <Text variant="bodySm">{perSide ? L.perSide : L.reps}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Jedno ponavljanje više"
          onPress={() => onChange?.({ ...values, reps: reps + 1 })}
          className="h-full w-14 items-center justify-center active:opacity-60"
        >
          <Icon name="plus" size={22} color="#F3F3F4" />
        </Pressable>
      </View>

      <RpePicker
        value={values?.rpe}
        onChange={(rpe) => onChange?.({ ...values, rpe })}
        {...(targetRpe ? { target: targetRpe } : {})}
      />

      <Button label={L.logSet} icon="done" onPress={onConfirm} loading={saving} />
    </Animated.View>
  );
}
