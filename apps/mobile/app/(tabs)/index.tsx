import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../../src/api/client';
import { workouts } from '../../src/api/endpoints';
import { keys, staleness } from '../../src/api/queries';
import { useSession } from '../../src/auth/session';
import { exerciseNames } from '../../src/content/exercises';
import { todayIn } from '../../src/lib/dates';
import { type TodayData, TodayScreen } from '../../src/screens/today';

const MONTHS_SR = [
  'januar',
  'februar',
  'mart',
  'april',
  'maj',
  'jun',
  'jul',
  'avgust',
  'septembar',
  'oktobar',
  'novembar',
  'decembar',
];
const DAYS_SR = ['Nedelja', 'Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota'];

/** Danas: one call, one screen. Everything else on this tab hangs off it. */
export default function TodayRoute() {
  const { athleteId, timezone } = useSession();
  const { i18n } = useTranslation();
  const router = useRouter();

  const date = todayIn(timezone);

  const today = useQuery({
    queryKey: keys.today(athleteId ?? ''),
    queryFn: () => workouts.today(athleteId ?? ''),
    enabled: !!athleteId,
    staleTime: staleness.today,
    refetchOnWindowFocus: true,
  });

  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    // The library needs a token like everything else; asking for it while signed out is a 401
    // on every visit to the sign-in screen.
    enabled: !!athleteId,
    staleTime: staleness.content,
  });

  const d = new Date(`${date}T12:00:00Z`);
  const dayLabel = `${DAYS_SR[d.getUTCDay()]} · ${d.getUTCDate()}. ${MONTHS_SR[d.getUTCMonth()]}`;

  // An athlete with no plan yet is not an error; onboarding (COM-74) picks it up from here.
  const missing = today.error instanceof ApiError && today.error.status === 404;

  return (
    <TodayScreen
      data={(today.data as TodayData | undefined) ?? null}
      loading={today.isPending && !!athleteId}
      error={
        today.error && !missing
          ? today.error instanceof ApiError
            ? today.error.message
            : 'Nema veze sa serverom.'
          : null
      }
      dayLabel={dayLabel}
      exerciseName={(id) => names.data?.[id]?.[i18n.language === 'en' ? 'en' : 'sr'] ?? id}
      onStart={() => {
        const workoutId = (today.data as TodayData | undefined)?.workout?.id;
        if (workoutId) router.push(`/sesija/${workoutId}`);
      }}
      onRetry={() => void today.refetch()}
    />
  );
}
