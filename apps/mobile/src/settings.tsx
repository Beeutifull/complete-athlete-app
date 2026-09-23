import { File, Paths } from 'expo-file-system';
import { colorScheme } from 'nativewind';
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
import { Appearance } from 'react-native';

/**
 * Device-side preferences: theme and reminder switches. They live in a small file next to the
 * assessment draft; nothing here reaches the server. The session screen ignores the theme on
 * purpose — in the gym the phone is read between sets, and that is always dark.
 */
export type Theme = 'system' | 'light' | 'dark';
export interface Settings {
  theme: Theme;
  reminders: { weight: boolean; waist: boolean; session: boolean };
}
const DEFAULT: Settings = {
  theme: 'dark',
  reminders: { weight: false, waist: false, session: false },
};

interface Ctx {
  settings: Settings;
  update: (change: Partial<Settings>) => void;
}
const SettingsContext = createContext<Ctx | null>(null);
const file = () => new File(Paths.document, 'settings.json');

export function applyTheme(theme: Theme): void {
  const scheme: 'light' | 'dark' =
    theme === 'system' ? (Appearance.getColorScheme() === 'light' ? 'light' : 'dark') : theme;
  Appearance.setColorScheme(theme === 'system' ? 'unspecified' : theme);
  colorScheme.set(scheme);
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT);
  const loaded = useRef(false);

  useEffect(() => {
    void (async () => {
      try {
        const f = file();
        if (f.exists) {
          const parsed = JSON.parse(await f.text()) as Partial<Settings>;
          const next = {
            ...DEFAULT,
            ...parsed,
            reminders: { ...DEFAULT.reminders, ...parsed.reminders },
          };
          setSettings(next);
          applyTheme(next.theme);
        }
      } catch {
        // Unreadable settings fall back to the defaults; nothing here is worth an error screen.
      }
      loaded.current = true;
    })();
  }, []);

  const update = useCallback((change: Partial<Settings>) => {
    setSettings((s) => {
      const next = { ...s, ...change, reminders: { ...s.reminders, ...change.reminders } };
      if (change.theme) applyTheme(change.theme);
      try {
        const f = file();
        if (!f.exists) f.create();
        f.write(JSON.stringify(next));
      } catch {
        // Kept in memory for this run.
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, update }), [settings, update]);
  return <SettingsContext value={value}>{children}</SettingsContext>;
}

export function useSettings(): Ctx {
  const ctx = use(SettingsContext);
  if (!ctx) throw new Error('useSettings outside SettingsProvider');
  return ctx;
}
