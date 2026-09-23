import {
  Banner,
  Button,
  Chip,
  Icon,
  type IconName,
  OptionRow,
  SelectTile,
  Slider,
  Text,
  TileGrid,
  TopNav,
} from '@complete-athlete/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { athletes, workouts } from '../../src/api/endpoints';
import { keys } from '../../src/api/queries';
import { useSession } from '../../src/auth/session';
import { uuid } from '../../src/lib/uuid';

/**
 * „Boli me" — the safety escape (document 09). Reachable from every set, done in ten seconds:
 * which joint, what kind, how strong, send. The server answers with the ladder step for the rest
 * of today, and a knee always comes back with the five red-flag questions.
 *
 * Three screens in one route, because the athlete must not be able to leave halfway: the report
 * (C10), what happens now (C11), and the knee questions when they apply.
 */

const JOINTS = [
  'knee_left',
  'knee_right',
  'hip',
  'low_back',
  'shoulder',
  'other',
] as const satisfies readonly IconName[];
type Joint = (typeof JOINTS)[number];

const CLASSES = [
  { id: 'NORMALAN_NAPOR', icon: 'strength' },
  { id: 'DOMS', icon: 'soreness' },
  { id: 'NELAGODNOST', icon: 'caution' },
  { id: 'BOL_U_ZGLOBU', icon: 'pain' },
  { id: 'OSTAR_ILI_NEOBICAN', icon: 'sharp' },
] as const satisfies readonly { id: string; icon: IconName }[];
type PainClass = (typeof CLASSES)[number]['id'];

type PainAnswer = Awaited<ReturnType<typeof workouts.pain>>;
type RedFlagAnswer = Awaited<ReturnType<typeof workouts.redFlags>>;

export default function PainRoute() {
  const { workoutId, exerciseId, setId } = useLocalSearchParams<{
    workoutId: string;
    exerciseId?: string;
    setId?: string;
  }>();
  const { athleteId } = useSession();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [joint, setJoint] = useState<Joint | undefined>(undefined);
  const [klass, setKlass] = useState<PainClass | undefined>(undefined);
  const [severity, setSeverity] = useState(4);
  const [yes, setYes] = useState<string[]>([]);
  const [step, setStep] = useState<'report' | 'ladder' | 'questions' | 'done'>('report');
  // Minted once per screen: a retry after a dropped connection is the same report on the server.
  const reportId = useRef(uuid());

  const report = useMutation({
    mutationFn: () =>
      workouts.pain(workoutId, {
        joint: joint ?? 'other',
        class: klass ?? 'NELAGODNOST',
        severity,
        reportId: reportId.current,
        ...(exerciseId ? { exerciseId } : {}),
        ...(setId ? { exerciseSetId: setId } : {}),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.workout(workoutId) });
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
      setStep('ladder');
    },
  });

  const flags = useMutation({
    mutationFn: () => workouts.redFlags(workoutId, { joint: joint ?? 'other', answers: yes }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.workout(workoutId) });
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
      setStep('done');
    },
  });

  const answer = report.data as PainAnswer | undefined;
  const questions = answer?.redFlagQuestions ?? [];
  const jointName = joint ? t(`pain.joints.${joint}`) : '';

  const leave = () => router.back();

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      {step === 'report' ? (
        <>
          <TopNav title={t('pain.title')} onBack={leave} />
          <ScrollView
            className="px-gutter"
            contentContainerStyle={{ paddingBottom: insets.bottom + 24, gap: 28 }}
          >
            <View className="gap-2 pt-2">
              <Text variant="title" className="text-center">
                {t('pain.where')}
              </Text>
              <Text variant="bodySm" className="text-center">
                {t('pain.intro')}
              </Text>
            </View>

            <View className="gap-3">
              <Text variant="label">{t('pain.joint')}</Text>
              <TileGrid>
                {JOINTS.map((j) => (
                  <SelectTile
                    key={j}
                    label={t(`pain.joints.${j}`)}
                    icon={j}
                    selected={joint === j}
                    onPress={() => setJoint(j)}
                  />
                ))}
              </TileGrid>
            </View>

            <View className="gap-3">
              <Text variant="label">{t('pain.kind')}</Text>
              <View className="gap-2">
                {CLASSES.map((c) => (
                  <OptionRow
                    key={c.id}
                    label={t(`pain.classes.${c.id}`)}
                    icon={c.icon}
                    mode="single"
                    selected={klass === c.id}
                    onPress={() => setKlass(c.id)}
                  />
                ))}
              </View>
            </View>

            <View className="gap-3">
              <Text variant="label">{t('pain.severity')}</Text>
              <Slider
                value={severity}
                onChange={setSeverity}
                hints={{ min: t('pain.severityMin'), max: t('pain.severityMax') }}
                accessibilityLabel={t('pain.severity')}
              />
            </View>

            {report.isError ? (
              <Banner tone="danger" title={t('pain.sendFailed')} detail={t('common.retry')} />
            ) : null}

            <Button
              label={t('pain.send')}
              icon="forward"
              disabled={!joint || !klass}
              loading={report.isPending}
              onPress={() => report.mutate()}
            />
          </ScrollView>
        </>
      ) : null}

      {step === 'ladder' && answer ? (
        <Ladder
          answer={answer}
          heading={`${jointName} · ${severity}/10`}
          onAccept={() => (questions.length > 0 ? setStep('questions') : leave())}
          onKeep={questions.length > 0 ? undefined : leave}
          nextLabel={
            questions.length > 0
              ? t('pain.toQuestions', { count: questions.length })
              : answer.ladder.nextKg !== undefined
                ? t('pain.acceptKg', { kg: answer.ladder.nextKg })
                : t('pain.accept')
          }
          bottom={insets.bottom}
        />
      ) : null}

      {step === 'questions' ? (
        <>
          <TopNav title={t('pain.questionsTitle')} onBack={() => setStep('ladder')} />
          <ScrollView
            className="px-gutter"
            contentContainerStyle={{ paddingBottom: insets.bottom + 24, gap: 24 }}
          >
            <View className="gap-2 pt-2">
              <Text variant="title" className="text-center">
                {t('pain.questionsHeading')}
              </Text>
              <Text variant="bodySm" className="text-center">
                {t('pain.questionsIntro')}
              </Text>
            </View>
            <View className="gap-5">
              {questions.map((q) => {
                const isYes = yes.includes(q.id);
                return (
                  <View key={q.id} className="gap-2">
                    <Text variant="label">{q.text}</Text>
                    <View className="flex-row gap-2">
                      <Chip
                        label={t('common.no')}
                        tone="neutral"
                        selected={!isYes}
                        onPress={() => setYes((v) => v.filter((x) => x !== q.id))}
                      />
                      <Chip
                        label={t('common.yes')}
                        tone="danger"
                        selected={isYes}
                        onPress={() => setYes((v) => (v.includes(q.id) ? v : [...v, q.id]))}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
            {flags.isError ? (
              <Banner tone="danger" title={t('pain.sendFailed')} detail={t('common.retry')} />
            ) : null}
            <Button
              label={t('common.continue')}
              icon="forward"
              loading={flags.isPending}
              onPress={() => flags.mutate()}
            />
          </ScrollView>
        </>
      ) : null}

      {step === 'done' && flags.data ? (
        <Done
          answer={flags.data as RedFlagAnswer}
          yesTexts={questions.filter((q) => yes.includes(q.id)).map((q) => q.text)}
          onLeave={leave}
          onExport={() => {
            if (!athleteId) return;
            void athletes.export(athleteId).then((doc) =>
              Share.share({
                title: t('pain.exportTitle'),
                message: JSON.stringify(doc, null, 2),
              }),
            );
          }}
          bottom={insets.bottom}
        />
      ) : null}
    </View>
  );
}

/** C11 — what happens with the rest of today. The headline is the decision; the cards say why. */
function Ladder({
  answer,
  heading,
  nextLabel,
  onAccept,
  onKeep,
  bottom,
}: {
  answer: PainAnswer;
  heading: string;
  nextLabel: string;
  onAccept: () => void;
  onKeep: (() => void) | undefined;
  bottom: number;
}) {
  const { t } = useTranslation();
  const { ladder, substitute, redFlagQuestions } = answer;
  return (
    <>
      <TopNav title={heading} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingBottom: bottom + 24, gap: 16 }}
      >
        <Text variant="title" className="pt-2 text-center">
          {t(`pain.actions.${ladder.action}`, { defaultValue: ladder.message })}
        </Text>

        <View className="gap-2 rounded-xl bg-surface p-4">
          <Text variant="subheading">{t('pain.step', { step: ladder.step })}</Text>
          <Text variant="bodySm">{ladder.message}</Text>
        </View>

        {substitute ? (
          <View className="gap-2 rounded-xl bg-surface p-4">
            <Text variant="subheading">{t('pain.substitute')}</Text>
            <Text variant="bodySm">{substitute.nameSr}</Text>
          </View>
        ) : null}

        {redFlagQuestions && redFlagQuestions.length > 0 ? (
          <Banner
            tone="warning"
            title={t('pain.kneeFollows', { count: redFlagQuestions.length })}
            detail={t('pain.kneeAlways')}
          />
        ) : null}

        <View className="mt-2 gap-2">
          <Button label={nextLabel} icon="forward" onPress={onAccept} />
          {onKeep ? <Button label={t('pain.keep')} variant="secondary" onPress={onKeep} /> : null}
        </View>
      </ScrollView>
    </>
  );
}

function Done({
  answer,
  yesTexts,
  onLeave,
  onExport,
  bottom,
}: {
  answer: RedFlagAnswer;
  yesTexts: string[];
  onLeave: () => void;
  onExport: () => void;
  bottom: number;
}) {
  const { t } = useTranslation();
  return (
    <>
      <TopNav title={t('pain.questionsTitle')} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingBottom: bottom + 24, gap: 20 }}
      >
        <View className="items-center pt-2">
          <View
            className={`h-14 w-14 items-center justify-center rounded-pill ${answer.raised ? 'bg-danger-soft' : 'bg-success-soft'}`}
          >
            <Icon
              name={answer.raised ? 'redFlag' : 'doneCircle'}
              size={24}
              color={answer.raised ? '#EF4444' : '#84CC16'}
            />
          </View>
        </View>
        <Text variant="title" className="text-center">
          {answer.raised ? t('pain.raised') : t('pain.notRaised')}
        </Text>
        <Text variant="bodySm" className="text-center">
          {answer.raised ? t('pain.raisedDetail') : answer.message}
        </Text>
        {answer.raised
          ? yesTexts.map((text) => (
              <Banner key={text} tone="danger" title={text} detail={t('pain.clearedByClinician')} />
            ))
          : null}
        {answer.raised ? (
          <Button label={t('pain.export')} icon="export" onPress={onExport} />
        ) : null}
        <Button
          label={answer.raised ? t('pain.continueUpper') : t('pain.backToSession')}
          variant={answer.raised ? 'secondary' : 'primary'}
          onPress={onLeave}
        />
      </ScrollView>
    </>
  );
}
