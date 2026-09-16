import {
  Button,
  RestTimer,
  SectionHeader,
  SetRow,
  type SetValues,
  Text,
  TopNav,
} from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { workouts } from '../../src/api/endpoints';
import { keys, staleness } from '../../src/api/queries';
import { useSession } from '../../src/auth/session';
import { exerciseNames } from '../../src/content/exercises';

interface Row {
  id: string;
  exerciseId: string;
  sectionType: string;
  setIndex: number;
  plannedReps: number | null;
  plannedKg: number | null;
  plannedRpeMax: number | null;
  actualReps: number | null;
  actualKg: number | null;
  rpe: number | null;
  completed: boolean;
}

const SECTION_SR: Record<string, string> = {
  WARMUP: 'Zagrevanje',
  SKILL: 'Veština',
  POWER: 'Snaga — eksplozivno',
  MAIN_STRENGTH: 'Glavna snaga',
  ACCESSORY: 'Pomoćno',
  CALISTHENICS: 'Sopstvena težina',
  CORE: 'Trup',
  CONDITIONING: 'Kondicija',
  ZONE_2: 'Zone 2',
  MOBILITY: 'Mobilnost',
  COOLDOWN: 'Hlađenje',
};

/** The session, in the gym. Sets open where they stand; the list never leaves the screen. */
export default function SessionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { athleteId } = useSession();
  const { i18n } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<SetValues>({});
  const [restFrom, setRestFrom] = useState<Date | undefined>(undefined);

  const started = useQuery({
    queryKey: keys.workout(id),
    queryFn: () => workouts.start(id, {}),
    staleTime: staleness.today,
  });

  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    staleTime: staleness.content,
  });

  const log = useMutation({
    mutationFn: (input: { setId: string; values: SetValues }) =>
      workouts.logSet(id, input.setId, {
        ...(input.values.kg !== undefined ? { actualKg: input.values.kg } : {}),
        ...(input.values.reps !== undefined ? { actualReps: input.values.reps } : {}),
        ...(input.values.rpe !== undefined ? { rpe: input.values.rpe } : {}),
        completed: true,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.workout(id) });
      setOpen(null);
      setRestFrom(new Date());
    },
  });

  const finish = useMutation({
    mutationFn: () => workouts.finish(id, {}),
    onSuccess: () => {
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
      router.back();
    },
  });

  const rows = ((started.data as { sets?: Row[] } | undefined)?.sets ?? []) as Row[];
  const name = (exerciseId: string) =>
    names.data?.[exerciseId]?.[i18n.language === 'en' ? 'en' : 'sr'] ?? exerciseId;

  // Sets arrive flat; the screen groups them the way the session reads: section, then exercise.
  const sections: { type: string; exercises: { exerciseId: string; sets: Row[] }[] }[] = [];
  for (const row of rows) {
    let section = sections.at(-1);
    if (!section || section.type !== row.sectionType) {
      section = { type: row.sectionType, exercises: [] };
      sections.push(section);
    }
    let exercise = section.exercises.at(-1);
    if (!exercise || exercise.exerciseId !== row.exerciseId) {
      exercise = { exerciseId: row.exerciseId, sets: [] };
      section.exercises.push(exercise);
    }
    exercise.sets.push(row);
  }

  const done = rows.filter((r) => r.completed).length;

  return (
    <View className="flex-1 bg-bg">
      <TopNav
        title="Sesija"
        onBack={() => router.back()}
        progress={rows.length > 0 ? done / rows.length : 0}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 48 }} className="px-gutter">
        {restFrom ? (
          <View className="mb-3">
            <RestTimer startedAt={restFrom} targetSec={150} onSkip={() => setRestFrom(undefined)} />
          </View>
        ) : null}

        {started.isPending ? <Text variant="bodySm">Učitavanje sesije…</Text> : null}

        {sections.map((section) => (
          <View key={`${section.type}-${section.exercises[0]?.exerciseId}`}>
            <SectionHeader
              title={SECTION_SR[section.type] ?? section.type}
              meta={`${section.exercises.reduce((n, e) => n + e.sets.length, 0)} serija`}
            />
            {section.exercises.map((exercise) => (
              <View key={exercise.exerciseId} className="mb-4 gap-1">
                <Text variant="subheading">{name(exercise.exerciseId)}</Text>
                {exercise.sets.map((row) => (
                  <SetRow
                    key={row.id}
                    index={row.setIndex + 1}
                    state={open === row.id ? 'open' : row.completed ? 'done' : 'waiting'}
                    planned={{
                      ...(row.plannedKg !== null ? { kg: row.plannedKg } : {}),
                      ...(row.plannedReps !== null ? { reps: row.plannedReps } : {}),
                    }}
                    values={
                      open === row.id
                        ? draft
                        : {
                            ...(row.actualKg !== null ? { kg: row.actualKg } : {}),
                            ...(row.actualReps !== null ? { reps: row.actualReps } : {}),
                            ...(row.rpe !== null ? { rpe: row.rpe } : {}),
                          }
                    }
                    {...(row.plannedRpeMax !== null
                      ? { targetRpe: { max: row.plannedRpeMax } }
                      : {})}
                    saving={log.isPending && open === row.id}
                    onOpen={() => {
                      setOpen(row.id);
                      setDraft({
                        ...((row.actualKg ?? row.plannedKg)
                          ? { kg: row.actualKg ?? row.plannedKg ?? 0 }
                          : {}),
                        ...((row.actualReps ?? row.plannedReps)
                          ? { reps: row.actualReps ?? row.plannedReps ?? 0 }
                          : {}),
                        ...(row.rpe !== null ? { rpe: row.rpe } : {}),
                      });
                    }}
                    onChange={setDraft}
                    onConfirm={() => log.mutate({ setId: row.id, values: draft })}
                  />
                ))}
              </View>
            ))}
          </View>
        ))}

        {rows.length > 0 ? (
          <View className="mt-4">
            <Button
              label="Završi sesiju"
              icon="done"
              loading={finish.isPending}
              onPress={() => finish.mutate()}
            />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
