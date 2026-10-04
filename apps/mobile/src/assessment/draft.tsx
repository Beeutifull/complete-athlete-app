import { File, Paths } from 'expo-file-system';
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

/**
 * The assessment draft — „nacrt čeka na telefonu".
 *
 * Nine steps over two days cannot live in component state: the athlete leaves between ramps, the
 * app gets killed, and the answers must be there on Thursday. So every answer goes into one
 * object that is written to a file in the app's document directory on each change and read back
 * on launch. The server only sees it once, whole, at the end (POST /athletes/:id/assessments).
 *
 * The draft is deliberately looser than the API's `Assessment`: a half-filled form has holes,
 * and the schema is only asked to agree when the last step submits.
 */
export interface Draft {
  /** Questionnaire answers by question id (step 1). */
  answers: Record<string, string | number | boolean | undefined>;
  body?: { weightKg?: number; waistCm?: number };
  movement?: Record<string, unknown>;
  strength: { exerciseId: string; kg: number; reps: number; rpe: number }[];
  /** Every ramp set as it was lifted, per exercise; `strength` holds the one that counts. */
  ramps?: Record<string, { kg: number; reps: number; rpe: number }[]>;
  /** Ramps pain stopped: recorded as interrupted, never as zero. */
  interrupted?: string[];
  /** When day A's ramps finished; day B unlocks 48 h later. */
  dayADoneAt?: string;
  /** When the athlete asked to be reminded of day B. */
  remindAt?: string;
  relative?: Record<string, number | undefined>;
  aerobic?: Record<string, number | string | undefined>;
  /** Last step the athlete stood on, so „Nastavi procenu" lands there. */
  resume?: string;
}

const EMPTY: Draft = { answers: {}, strength: [] };

interface DraftContext {
  draft: Draft;
  ready: boolean;
  /** The draft as it was when `clear()` ran — the result screen reads its notes from here. */
  lastSent: Draft | null;
  patch: (change: Partial<Draft>) => void;
  answer: (id: string, value: string | number | boolean | undefined) => void;
  clear: () => void;
}

const Ctx = createContext<DraftContext | null>(null);

const file = () => new File(Paths.document, 'assessment-draft.json');

export function AssessmentDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [lastSent, setLastSent] = useState<Draft | null>(null);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  // Mirror of the state for callbacks that must not queue an update from inside an updater.
  const current = useRef<Draft>(EMPTY);
  current.current = draft;

  useEffect(() => {
    void (async () => {
      try {
        const f = file();
        if (f.exists) {
          const parsed = JSON.parse(await f.text()) as Partial<Draft>;
          setDraft({ ...EMPTY, ...parsed });
        }
      } catch {
        // A corrupt draft is worth less than a clean start; the athlete re-answers a few questions.
      }
      loaded.current = true;
      setReady(true);
    })();
  }, []);

  // Write after every change, once the first read is done so an empty draft never overwrites a real one.
  useEffect(() => {
    if (!loaded.current) return;
    try {
      const f = file();
      if (!f.exists) f.create();
      f.write(JSON.stringify(draft));
    } catch {
      // Disk full or sandbox oddity: the in-memory draft still carries the session.
    }
  }, [draft]);

  const patch = useCallback((change: Partial<Draft>) => setDraft((d) => ({ ...d, ...change })), []);
  const answer = useCallback(
    (id: string, value: string | number | boolean | undefined) =>
      setDraft((d) => ({ ...d, answers: { ...d.answers, [id]: value } })),
    [],
  );
  const clear = useCallback(() => {
    setLastSent(current.current);
    setDraft(EMPTY);
    try {
      const f = file();
      if (f.exists) f.delete();
    } catch {
      // Nothing to do; the next write recreates it.
    }
  }, []);

  const value = useMemo(
    () => ({ draft, ready, lastSent, patch, answer, clear }),
    [draft, ready, lastSent, patch, answer, clear],
  );
  return <Ctx value={value}>{children}</Ctx>;
}

export function useAssessmentDraft(): DraftContext {
  const ctx = use(Ctx);
  if (!ctx) throw new Error('useAssessmentDraft outside AssessmentDraftProvider');
  return ctx;
}
