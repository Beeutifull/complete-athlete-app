import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ApiError, loadTokens, setSignedOutHandler, setTokens } from '../api/client';
import { athletes as athletesApi, auth as authApi } from '../api/endpoints';

interface Session {
  /** `error`: the token is fine but the first call failed (server down, no network) — retry, never sign out. */
  status: 'loading' | 'signedOut' | 'signedIn' | 'error';
  lastError: string | null;
  retry: () => Promise<void>;
  /** The athlete this session works on. One user, one athlete for now (ADR 0007). */
  athleteId: string | null;
  timezone: string;
  signIn: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Called after creating the first athlete, so the rest of the app can move on. */
  refreshAthlete: () => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

/**
 * Who is signed in, and which athlete the screens are about.
 *
 * The athlete is looked up once after signing in rather than passed around: every screen needs it,
 * and threading an id through the tree is how half of them end up reading a stale one.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Session['status']>('loading');
  const [lastError, setLastError] = useState<string | null>(null);
  const [athleteId, setAthleteId] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('Europe/Belgrade');
  const queryClient = useQueryClient();

  const loadAthlete = useCallback(async () => {
    const list = await athletesApi.list();
    const first = list[0];
    setAthleteId(first?.id ?? null);
    if (first?.timezone) setTimezone(first.timezone);
  }, []);

  // Cold start: a token in the keychain means the session survived the app being closed.
  useEffect(() => {
    void (async () => {
      const pair = await loadTokens();
      if (!pair) {
        setStatus('signedOut');
        return;
      }
      try {
        await loadAthlete();
        setStatus('signedIn');
      } catch (e) {
        // Only a refused token is a dead session. A server that is down or a network that is
        // not there must not sign the athlete out — that was the sign-out nobody could explain.
        if (e instanceof ApiError && e.status === 401) {
          await setTokens(null);
          setStatus('signedOut');
        } else {
          setLastError(e instanceof Error ? e.message : String(e));
          setStatus('error');
        }
      }
    })();
  }, [loadAthlete]);

  // The client signs out on its own when a refresh finally fails; the app has to follow.
  useEffect(() => {
    setSignedOutHandler(() => {
      setAthleteId(null);
      setStatus('signedOut');
      queryClient.clear();
    });
  }, [queryClient]);

  const value = useMemo<Session>(
    () => ({
      status,
      athleteId,
      timezone,
      signIn: async (email, password) => {
        const pair = await authApi.login({ email, password });
        await setTokens({ accessToken: pair.accessToken, refreshToken: pair.refreshToken });
        await loadAthlete();
        setStatus('signedIn');
      },
      register: async (email, password) => {
        const pair = await authApi.register({ email, password });
        await setTokens({ accessToken: pair.accessToken, refreshToken: pair.refreshToken });
        setAthleteId(null);
        setStatus('signedIn');
      },
      signOut: async () => {
        await setTokens(null);
        setAthleteId(null);
        setStatus('signedOut');
        queryClient.clear();
      },
      refreshAthlete: loadAthlete,
      lastError,
      retry: async () => {
        setStatus('loading');
        try {
          await loadAthlete();
          setStatus('signedIn');
        } catch (e) {
          setLastError(e instanceof Error ? e.message : String(e));
          setStatus('error');
        }
      },
    }),
    [status, lastError, athleteId, timezone, loadAthlete, queryClient],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): Session {
  const ctx = use(SessionContext);
  if (!ctx) throw new Error('useSession outside SessionProvider');
  return ctx;
}
