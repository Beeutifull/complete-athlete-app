import {
  Button,
  ListRow,
  SectionHeader,
  Segmented,
  Text,
  Toggle,
  TopNav,
} from '@complete-athlete/ui';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { assignments, athletes, auth } from '../src/api/endpoints';
import { keys } from '../src/api/queries';
import { useSession } from '../src/auth/session';
import { deviceTimezone } from '../src/lib/dates';
import { remindersSupported, syncReminders } from '../src/lib/reminders';
import { type Theme, useSettings } from '../src/settings';

/**
 * E3 — settings: the time zone (it decides what „today" means), the theme (the session stays dark
 * whatever is chosen), reminder switches, and the two ways out. Reminders are recorded here; the
 * notifications themselves arrive with a later version, and the screen says so.
 */
export default function SettingsRoute() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { athleteId, signOut } = useSession();
  const { settings, update } = useSettings();
  const id = athleteId ?? '';

  const athlete = useQuery({
    queryKey: keys.athlete(id),
    queryFn: () => athletes.get(id),
    enabled: !!athleteId,
  });
  const active = useQuery({
    queryKey: keys.assignment(id),
    queryFn: () => assignments.active(id),
    enabled: !!athleteId,
    retry: false,
  });
  const sessionDays = Object.values(active.data?.dayMapping ?? {});
  // Every switch re-syncs the device schedule, so what rings always equals what is shown.
  const setReminder = (change: Partial<typeof settings.reminders>) => {
    const reminders = { ...settings.reminders, ...change };
    update({ reminders });
    void syncReminders(reminders, sessionDays, {
      weight: { title: t('reminders.weightTitle'), body: t('reminders.weightBody') },
      waist: { title: t('reminders.waistTitle'), body: t('reminders.waistBody') },
      session: { title: t('reminders.sessionTitle'), body: t('reminders.sessionBody') },
    });
  };
  const device = deviceTimezone();
  const current = athlete.data?.timezone;
  const differs = !!current && current !== device;

  const setZone = useMutation({
    mutationFn: () => athletes.update(id, { timezone: device }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: keys.athlete(id) }),
  });
  const logoutAll = useMutation({
    mutationFn: () => auth.logoutAll(),
    onSuccess: () => void signOut(),
  });

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <TopNav title={t('me.settings')} onBack={() => router.back()} />
      <ScrollView
        className="px-gutter"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24, gap: 12 }}
      >
        <SectionHeader title={t('settings.timeAndLook')} />
        <ListRow
          title={t('profile.timezone')}
          meta={
            differs ? t('settings.deviceDiffers', { zone: device }) : t('settings.timezoneMeta')
          }
          value={current ?? device}
          trailing={differs ? 'chevron' : 'none'}
          {...(differs ? { onPress: () => setZone.mutate() } : {})}
        />
        <Text variant="subheading">{t('settings.theme')}</Text>
        <Segmented<Theme>
          options={[
            { value: 'system', label: t('settings.system') },
            { value: 'light', label: t('settings.light') },
            { value: 'dark', label: t('settings.dark') },
          ]}
          value={settings.theme}
          onChange={(theme) => update({ theme })}
        />
        <Text variant="caption">{t('settings.themeNote')}</Text>

        <SectionHeader title={t('settings.reminders')} meta={t('settings.remindersMeta')} />
        <Toggle
          label={t('settings.morningWeight')}
          detail={t('settings.morningWeightDetail')}
          value={settings.reminders.weight}
          onChange={(v) => setReminder({ weight: v })}
        />
        <Toggle
          label={t('settings.waist')}
          detail={t('settings.waistDetail')}
          value={settings.reminders.waist}
          onChange={(v) => setReminder({ waist: v })}
        />
        <Toggle
          label={t('settings.trainingDay')}
          detail={t('settings.trainingDayDetail')}
          value={settings.reminders.session}
          onChange={(v) => setReminder({ session: v })}
        />
        <Toggle
          label={t('settings.painQuestion')}
          detail={t('settings.painQuestionDetail')}
          value
          disabled
          onChange={() => undefined}
        />
        <Text variant="caption">
          {remindersSupported ? t('settings.remindersNote') : t('settings.remindersExpoGo')}
        </Text>

        <SectionHeader title={t('settings.sessions')} />
        <Button label={t('settings.logout')} variant="secondary" onPress={() => void signOut()} />
        <Button
          label={t('settings.logoutAll')}
          variant="secondary"
          loading={logoutAll.isPending}
          onPress={() => logoutAll.mutate()}
        />
      </ScrollView>
    </View>
  );
}
