import { createContext, type ReactNode, use } from 'react';

/**
 * Every word the design system puts on screen.
 *
 * A design system must not contain copy. The moment a component says „odmor" out loud it belongs to
 * one language, and the app around it can be in another — which is exactly what happened here: an
 * English screen with a Serbian word in the middle of a prescription line.
 *
 * The package still must not import the app's i18n, or it stops being a package. So the strings
 * arrive through one context with Serbian defaults, and the app feeds it from i18next.
 */
export interface UiLabels {
  /** Reachable from every set; the safety escape (document 09). */
  painButton: string;
  set: string;
  reps: string;
  perSide: string;
  logSet: string;
  rest: string;
  step: string;
  perHand: string;
  plan: string;
  bodyweight: string;
  rpeTarget: string;
  halfStep: string;
  showPassword: string;
  hidePassword: string;
  close: string;
  back: string;
  noSubstitute: string;
  noSubstituteDetail: string;
  substituteForPain: string;
  substituteForEquipment: string;
  suggested: string;
  gradeFull: string;
  gradePartial: string;
  gradeFallback: string;
  costPartial: string;
  costFallback: string;
  answeredYes: string;
  clearedByClinicianOnly: string;
  covers: string;
  redFlag: string;
  skip: string;
  of: string;
  previous: string;
  next: string;
  restOver: string;
  /** `{{time}}` is replaced by the app. */
  restLeft: string;
  decreaseBy: string;
  increaseBy: string;
}

const SR: UiLabels = {
  painButton: 'Boli me',
  set: 'Serija',
  reps: 'ponavljanja',
  perSide: 'po nozi',
  logSet: 'Upiši seriju',
  rest: 'odmor',
  step: 'korak',
  perHand: 'po ruci',
  plan: 'plan',
  bodyweight: 'Sopstvena težina',
  rpeTarget: 'cilj',
  halfStep: 'Pola stepena',
  showPassword: 'Prikaži lozinku',
  hidePassword: 'Sakrij lozinku',
  close: 'Zatvori',
  back: 'Nazad',
  noSubstitute: 'Nema zamene za ovu vežbu',
  noSubstituteDetail:
    'Plan ne nudi nijednu alternativu koja ne opterećuje isti zglob. Preskoči vežbu; ostatak sesije ide normalno.',
  substituteForPain: 'Zamena zbog bola',
  substituteForEquipment: 'Zamena jer sprave nema',
  suggested: 'predlog',
  gradeFull: 'Puna zamena',
  gradePartial: 'Delimična',
  gradeFallback: 'Rezerva',
  costPartial: 'Gubi se rad na veštini; nedelja se ne računa za izlaz.',
  costFallback: 'Drži obrazac, ali ne nosi opterećenje kao original.',
  answeredYes: 'Odgovoreno sa „da"',
  clearedByClinicianOnly:
    'Skida je samo stručnjak — ne vreme i ne nov plan. Aplikacija ne procenjuje uzrok bola.',
  covers: 'Pokriva',
  redFlag: 'Crvena zastavica',
  skip: 'Preskoči',
  of: 'od',
  previous: 'Prethodna vežba',
  next: 'Sledeća vežba',
  restOver: 'Odmor je istekao',
  restLeft: 'Odmor, preostalo {{time}}',
  decreaseBy: 'Smanji za {{kg}} kilograma',
  increaseBy: 'Povećaj za {{kg}} kilograma',
};

const LabelsContext = createContext<UiLabels>(SR);

export function UiLabelsProvider({
  labels,
  children,
}: {
  /** Only the words that differ need passing; the rest fall back to Serbian. */
  labels?: Partial<UiLabels>;
  children: ReactNode;
}) {
  return <LabelsContext value={{ ...SR, ...labels }}>{children}</LabelsContext>;
}

export function useLabels(): UiLabels {
  return use(LabelsContext);
}

/** The defaults, for stories and for anyone who wants to start from them. */
export const DEFAULT_LABELS = SR;
