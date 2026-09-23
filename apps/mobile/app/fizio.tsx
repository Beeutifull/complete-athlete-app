import { Button, ListRow, SectionHeader, StatTile, Text, TopNav } from '@complete-athlete/ui';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assessments, athletes, progress } from '../src/api/endpoints';
import { keys, staleness } from '../src/api/queries';
import { useSession } from '../src/auth/session';
import { exerciseNames } from '../src/content/exercises';

/**
 * D7 — the page shown at a physiotherapist's appointment: numbers without interpretation. Knee
 * measurements from the assessment, e1RM per exercise, the aerobic test, and what the jumping
 * gate asks for. „Podeli" hands over the whole export as text; a PDF comes with a later version.
 */
export default function PhysioRoute() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { athleteId } = useSession();
  const id = athleteId ?? '';
  const lang = i18n.language === 'en' ? 'en' : 'sr';

  const latest = useQuery({
    queryKey: [...keys.athlete(id), 'assessment', 'latest'],
    queryFn: () => assessments.latest(id),
    enabled: !!athleteId,
    retry: false,
  });
  const prog = useQuery({
    queryKey: keys.progress(id),
    queryFn: () => progress.get(id),
    enabled: !!athleteId,
    staleTime: staleness.progress,
  });
  const names = useQuery({
    queryKey: keys.exercises,
    queryFn: exerciseNames,
    enabled: !!athleteId,
    staleTime: staleness.content,
  });
  const name = (exId: string) => names.data?.[exId]?.[lang] ?? exId;

  const a = latest.data as
    | {
        assessedOn?: string;
        derived?: { e1rm: Record<string, number>; zone2?: { hrFloor: number; hrCeiling: number } };
        movement?: { kneeToWall?: { leftCm: number; rightCm: number } };
        body?: { weightKg?: number };
        aerobic?: { hrFirstHalf?: number; hrSecondHalf?: number };
      }
    | undefined;
  const date = a?.assessedOn
    ? `${Number(a.assessedOn.slice(8, 10))}. ${Number(a.assessedOn.slice(5, 7))}. ${a.assessedOn.slice(0, 4)}`
    : '';
  const ktw = a?.movement?.kneeToWall;
  const weight = a?.body?.weightKg;
  const drift =
    a?.aerobic?.hrFirstHalf && a.aerobic.hrSecondHalf
      ? Math.round(((a.aerobic.hrSecondHalf - a.aerobic.hrFirstHalf) / a.aerobic.hrFirstHalf) * 100)
      : undefined;
  const zoneWeeks = prog.data?.zone2.slice(-4) ?? [];
  const zoneRange = zoneWeeks.length
    ? `${Math.min(...zoneWeeks.map((z) => z.minutes))}–${Math.max(...zoneWeeks.map((z) => z.minutes))} min`
    : '—';

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('physio.title')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 12 }}
      >
        <Text variant="bodySm">{t('physio.intro')}</Text>

        <SectionHeader title={t('physio.kneeMeasures')} meta={date} />
        <View className="flex-row gap-3">
          <StatTile
            label={t('physio.kneeToWall')}
            value={ktw ? `${ktw.leftCm} / ${ktw.rightCm} cm` : '—'}
            note={t('physio.leftRight')}
          />
          <StatTile
            label={t('physio.asymmetry')}
            value={ktw ? `${Math.abs(ktw.leftCm - ktw.rightCm)} cm` : '—'}
            note={t('physio.asymmetryNote')}
          />
        </View>
        <Text variant="caption">{t('physio.clinicalNote')}</Text>

        <SectionHeader title={t('physio.strength')} meta={t('physio.fromRamps')} />
        <View>
          {Object.entries(a?.derived?.e1rm ?? {}).map(([exId, kg]) => (
            <ListRow
              key={exId}
              title={name(exId)}
              meta={
                weight
                  ? `${(kg / weight).toLocaleString(lang === 'en' ? 'en-GB' : 'sr-RS', { maximumFractionDigits: 2 })} ${t('progress.timesMass')}`
                  : ''
              }
              value={`${kg} kg`}
              trailing="none"
            />
          ))}
        </View>

        <SectionHeader title={t('physio.aerobic')} meta={t('physio.lastWeeks')} />
        <View className="flex-row gap-3">
          <StatTile
            label={t('aerobic.driftEmpty')}
            value={drift !== undefined ? `${drift} %` : '—'}
            {...(a?.aerobic?.hrFirstHalf
              ? { note: `${a.aerobic.hrFirstHalf} → ${a.aerobic.hrSecondHalf} · 20 min` }
              : {})}
          />
          <StatTile
            label={t('physio.zone2Weekly')}
            value={zoneRange}
            {...(a?.derived?.zone2
              ? { note: `${a.derived.zone2.hrFloor}–${a.derived.zone2.hrCeiling} bpm` }
              : {})}
          />
        </View>

        <View className="gap-2 rounded-xl bg-surface p-4">
          <Text variant="subheading">{t('physio.gateTitle')}</Text>
          <Text variant="bodySm">{t('physio.gateBody')}</Text>
        </View>

        <Button
          label={t('physio.share')}
          icon="export"
          variant="secondary"
          onPress={() => {
            if (!athleteId) return;
            void athletes.export(athleteId).then((doc) =>
              Share.share({
                title: t('pain.exportTitle'),
                message: JSON.stringify(doc, null, 2),
              }),
            );
          }}
        />
      </ScrollView>
    </View>
  );
}
