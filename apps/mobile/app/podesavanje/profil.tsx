import {
  Banner,
  Button,
  Chip,
  type IconName,
  Input,
  SelectTile,
  Text,
  TileGrid,
  TopNav,
} from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { athletes } from '../../src/api/endpoints';
import { keys } from '../../src/api/queries';
import { useSession } from '../../src/auth/session';
import { deviceTimezone } from '../../src/lib/dates';
import { formatSerbianDate, parseSerbianDate } from '../../src/lib/serbian-date';

/**
 * B1 — the profile that every session reads before it is built: who, restrictions, what the gym
 * has, what a clinician has cleared. Filled once after sign-up (no athlete yet → create) and
 * editable later from „Ja" (→ patch). Same screen, so the two never drift apart.
 */

/** Flags the plan reacts to (document 15 §3.2). `none` is a choice, not an absence. */
const RESTRICTIONS = [
  { id: 'acl_left', icon: 'knee_left' },
  { id: 'acl_right', icon: 'knee_right' },
  { id: 'shoulder', icon: 'shoulder' },
  { id: 'low_back', icon: 'low_back' },
  { id: 'none', icon: 'none' },
] as const satisfies readonly { id: string; icon: IconName }[];

/** The nine the kit shows; the API knows more, and the rest can come as the list grows. */
const EQUIPMENT = [
  'barbell',
  'dumbbell',
  'kettlebell',
  'machine',
  'cable',
  'bike',
  'rower',
  'pull_up_bar',
  'trap_bar',
] as const satisfies readonly IconName[];
type Equipment = (typeof EQUIPMENT)[number];

/** What a physiotherapist may have cleared; the gates of document 08 §4 read these keys. */
const CLEARANCES = ['running', 'jumping'] as const;

export default function ProfileRoute() {
  const { athleteId, refreshAthlete } = useSession();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const editing = athleteId !== null;

  const existing = useQuery({
    queryKey: keys.athlete(athleteId ?? ''),
    queryFn: () => athletes.get(athleteId ?? ''),
    enabled: editing,
  });

  const [name, setName] = useState('');
  const [birth, setBirth] = useState('');
  const [height, setHeight] = useState('');
  const [restrictions, setRestrictions] = useState<string[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [clearance, setClearance] = useState<string[]>([]);
  const [touched, setTouched] = useState(false);
  const timezone = existing.data?.timezone ?? deviceTimezone();

  // Prefill once the profile arrives; the form is the athlete's from then on.
  useEffect(() => {
    const a = existing.data;
    if (!a) return;
    setName(a.displayName);
    setBirth(a.birthDate ? formatSerbianDate(a.birthDate) : '');
    setHeight(a.heightCm ? String(a.heightCm) : '');
    setRestrictions(a.profile.restrictions.length > 0 ? a.profile.restrictions : []);
    setEquipment(
      a.profile.equipment.filter((e): e is Equipment => EQUIPMENT.includes(e as Equipment)),
    );
    setClearance(a.profile.clinicianClearance);
  }, [existing.data]);

  const birthIso = birth.trim() ? parseSerbianDate(birth) : undefined;
  const heightNum = height.trim() ? Number(height.replace(',', '.')) : undefined;
  const heightOk =
    heightNum === undefined ||
    (Number.isInteger(heightNum) && heightNum >= 100 && heightNum <= 250);
  const nameOk = name.trim().length > 0;
  const birthOk = !birth.trim() || birthIso !== undefined;
  const valid = nameOk && birthOk && heightOk;

  const save = useMutation({
    mutationFn: async () => {
      const profile = {
        restrictions: restrictions.filter((r) => r !== 'none'),
        equipment,
        clinicianClearance: clearance,
      };
      if (editing && athleteId) {
        return athletes.update(athleteId, {
          displayName: name.trim(),
          birthDate: birthIso ?? null,
          heightCm: heightNum ?? null,
          profile,
        });
      }
      return athletes.create({
        displayName: name.trim(),
        timezone,
        ...(birthIso ? { birthDate: birthIso } : {}),
        ...(heightNum !== undefined ? { heightCm: heightNum } : {}),
        profile,
      });
    },
    onSuccess: async () => {
      await refreshAthlete();
      if (athleteId) void queryClient.invalidateQueries({ queryKey: keys.athlete(athleteId) });
      if (editing) router.back();
      else router.replace('/podesavanje/procena');
    },
  });

  const toggleRestriction = (id: string) =>
    setRestrictions((v) => {
      if (id === 'none') return v.includes('none') ? [] : ['none'];
      const next = v.filter((x) => x !== 'none');
      return next.includes(id) ? next.filter((x) => x !== id) : [...next, id];
    });

  const toggle = <T,>(set: (f: (v: T[]) => T[]) => void, id: T) =>
    set((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('profile.title')} {...(editing ? { onBack: () => router.back() } : {})} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, gap: 28 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="gap-2 pt-2">
          <Text variant="title">{t('profile.heading')}</Text>
          <Text variant="bodySm">{t('profile.intro')}</Text>
        </View>

        <View className="gap-4">
          <Text variant="label">{t('profile.basics')}</Text>
          <Input
            label={t('profile.name')}
            placeholder={t('profile.namePlaceholder')}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            {...(touched && !nameOk ? { error: t('profile.nameRequired') } : {})}
          />
          <Input
            label={t('profile.birthDate')}
            placeholder="14. 3. 1991."
            value={birth}
            onChangeText={setBirth}
            keyboardType="numbers-and-punctuation"
            {...(touched && !birthOk ? { error: t('profile.birthDateInvalid') } : {})}
          />
          <Input
            label={t('profile.height')}
            placeholder="183"
            unit="cm"
            value={height}
            onChangeText={setHeight}
            keyboardType="number-pad"
            {...(touched && !heightOk ? { error: t('profile.heightInvalid') } : {})}
          />
          <Input
            label={t('profile.timezone')}
            value={`${timezone} · ${t('profile.fromDevice')}`}
            editable={false}
          />
        </View>

        <View className="gap-3">
          <View className="gap-1">
            <Text variant="label">{t('profile.restrictions')}</Text>
            <Text variant="bodySm">{t('profile.restrictionsIntro')}</Text>
          </View>
          <TileGrid>
            {RESTRICTIONS.map((r) => (
              <SelectTile
                key={r.id}
                label={t(`profile.restriction.${r.id}`)}
                icon={r.icon}
                selected={restrictions.includes(r.id)}
                onPress={() => toggleRestriction(r.id)}
              />
            ))}
          </TileGrid>
        </View>

        <View className="gap-3">
          <View className="gap-1">
            <Text variant="label">{t('profile.equipment')}</Text>
            <Text variant="bodySm">{t('profile.equipmentIntro')}</Text>
          </View>
          <TileGrid>
            {EQUIPMENT.map((e) => (
              <SelectTile
                key={e}
                label={t(`profile.gear.${e}`)}
                icon={e}
                selected={equipment.includes(e)}
                onPress={() => toggle(setEquipment, e)}
              />
            ))}
          </TileGrid>
        </View>

        <View className="gap-3">
          <View className="gap-1">
            <Text variant="label">{t('profile.clearance')}</Text>
            <Text variant="bodySm">{t('profile.clearanceIntro')}</Text>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {CLEARANCES.map((c) => (
              <Chip
                key={c}
                label={t(`profile.cleared.${c}`)}
                selected={clearance.includes(c)}
                onPress={() => toggle(setClearance, c)}
              />
            ))}
            <Chip
              label={t('profile.cleared.none')}
              tone="accent"
              selected={clearance.length === 0}
              onPress={() => setClearance([])}
            />
          </View>
        </View>

        {save.isError ? (
          <Banner tone="danger" title={t('profile.saveFailed')} detail={t('common.retry')} />
        ) : null}

        <Button
          label={editing ? t('common.save') : t('profile.saveAndAssess')}
          icon="forward"
          loading={save.isPending}
          onPress={() => {
            setTouched(true);
            if (valid) save.mutate();
          }}
        />
      </ScrollView>
    </View>
  );
}
