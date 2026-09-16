import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import sr from './sr.json';

export const LANGUAGES = ['sr', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

/**
 * The phone decides, unless the athlete has said otherwise. Serbian is the fallback rather than
 * English: this is a Serbian athlete's app first, and a wrong guess should land on the language
 * the copy was written in.
 */
export function deviceLanguage(): Language {
  const tag = Localization.getLocales()[0]?.languageCode ?? 'sr';
  return (LANGUAGES as readonly string[]).includes(tag) ? (tag as Language) : 'sr';
}

void i18n.use(initReactI18next).init({
  resources: { sr: { translation: sr }, en: { translation: en } },
  lng: deviceLanguage(),
  fallbackLng: 'sr',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;

/**
 * The exercise library carries both names (document 12): `nameSr` for Serbian, `name` for English.
 * A missing Serbian name falls back to the English one rather than to the id, which is what the
 * athlete would otherwise read on the bar.
 */
export function exerciseName(
  exercise: { name: string; nameSr?: string | null | undefined },
  language: Language = i18n.language as Language,
): string {
  if (language === 'sr') return exercise.nameSr?.trim() || exercise.name;
  return exercise.name;
}
