import Constants from 'expo-constants';
import createClient, { type Middleware } from 'openapi-fetch';
import { asGlobalResponse } from './response';
import type { paths } from './schema';
import { clearTokens, readTokens, type TokenPair, writeTokens } from './tokens';

/**
 * Where the backend is.
 *
 * In development the phone is not the Mac: `localhost` on an iPhone is the iPhone. Expo already
 * knows which machine served the bundle (`hostUri`), so the API is looked up on that same host —
 * which means the address keeps working when the network changes, without editing anything.
 *
 * A build for the phone sets `extra.apiUrl` through its EAS profile and that wins.
 */
function resolveApiUrl(): string {
  const configured = Constants.expoConfig?.extra?.apiUrl as string | undefined;
  const port = (Constants.expoConfig?.extra?.apiPort as number | undefined) ?? 3100;

  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:${port}`;

  return configured ?? `http://localhost:${port}`;
}

export const API_URL: string = resolveApiUrl();

/** Thrown for anything the server refused. The message is already the one to show. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    /** The backend's request id, for matching a screen against a server log. */
    readonly requestId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Called when the session is gone for good, so the app can send the athlete to sign in. */
/** A short in-memory log of what the client did with tokens, read by the dev keychain screen. */
export const authLog: string[] = [];
function log(line: string): void {
  authLog.push(`${new Date().toISOString().slice(11, 19)} ${line}`);
  if (authLog.length > 40) authLog.shift();
}

let onSignedOut: (() => void) | undefined;
export function setSignedOutHandler(fn: () => void): void {
  onSignedOut = fn;
}

let tokens: TokenPair | null = null;
let loaded = false;

/** Read once at startup; every later change goes through `setTokens`. */
let loading: Promise<TokenPair | null> | null = null;

export async function loadTokens(): Promise<TokenPair | null> {
  if (loaded) return tokens;
  // Five requests fired together must not read the keychain five times; one read, shared.
  if (!loading) loading = readOnce().finally(() => (loading = null));
  return loading;
}

async function readOnce(): Promise<TokenPair | null> {
  if (!loaded) {
    // The keychain can refuse once (device just unlocked, store busy); one retry before believing it.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        tokens = await readTokens();
        loaded = true;
        log(`keychain: ${tokens ? `učitan ${tokens.refreshToken.slice(0, 6)}…` : 'prazan'}`);
        break;
      } catch (e) {
        log(
          `keychain: greška ${e instanceof Error ? e.message : String(e)} (pokušaj ${attempt + 1})`,
        );
        if (attempt === 1) {
          tokens = null;
          loaded = true;
        } else {
          await new Promise((r) => setTimeout(r, 300));
        }
      }
    }
  }
  return tokens;
}

/**
 * The keychain can refuse — a locked device, a restore onto new hardware, a simulator with no
 * keychain at all. That must not stop the athlete from training: the session lives in memory for
 * this run either way, and only its survival across a restart is lost.
 */
export let tokenStorageError: string | null = null;

export async function setTokens(pair: TokenPair | null): Promise<void> {
  tokens = pair;
  loaded = true;
  try {
    if (pair) await writeTokens(pair);
    else await clearTokens();
    tokenStorageError = null;
  } catch (e) {
    tokenStorageError = e instanceof Error ? e.message : String(e);
  }
}

/**
 * One refresh at a time. Three requests can find an expired token in the same instant, and three
 * refreshes would mean two of them present a token that the first one has already rotated away —
 * which the backend treats as a stolen token and answers by killing the whole session family.
 */
let refreshing: Promise<TokenPair | null> | null = null;

async function refresh(): Promise<TokenPair | null> {
  if (refreshing) return refreshing;

  refreshing = (async () => {
    const current = tokens?.refreshToken;
    if (!current) {
      log('refresh: nema refresh tokena');
      return null;
    }
    try {
      log(`refresh: šaljem ${current.slice(0, 6)}…`);
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ refreshToken: current }),
      });
      if (!res.ok) {
        log(`refresh: ${res.status} ${(await res.text()).slice(0, 80)}`);
        return null;
      }
      const pair = (await res.json()) as TokenPair;
      await setTokens(pair);
      log(`refresh: ok → ${pair.refreshToken.slice(0, 6)}…`);
      return pair;
    } catch (e) {
      log(`refresh: mreža ${e instanceof Error ? e.message : String(e)}`);
      // A network failure is not a dead session: keep what we have and let the caller retry.
      return tokens;
    } finally {
      refreshing = null;
    }
  })();

  return refreshing;
}

const auth: Middleware = {
  async onRequest({ request }) {
    const pair = await loadTokens();
    if (pair) request.headers.set('authorization', `Bearer ${pair.accessToken}`);
    return request;
  },

  /**
   * `openapi-fetch` reads a returned value as "I replaced the response", and demands it be a new
   * `Response`. Handing back the one we were given is not a no-op to it — it throws. So every path
   * that changes nothing returns `undefined`, and only the retry returns a response of its own.
   */
  async onResponse({ request, response }) {
    if (response.status !== 401) return undefined;
    log(`401 ${new URL(request.url).pathname}`);
    // `/auth/*` answering 401 means the credentials are wrong, not that the token is stale.
    if (new URL(request.url).pathname.startsWith('/auth/')) return undefined;

    const pair = await refresh();
    if (!pair) {
      await setTokens(null);
      onSignedOut?.();
      return undefined;
    }

    const retry = new Request(request, { headers: new Headers(request.headers) });
    retry.headers.set('authorization', `Bearer ${pair.accessToken}`);
    const res = await fetch(retry);
    log(`retry ${new URL(request.url).pathname} → ${res.status}`);
    return asGlobalResponse(res);
  },
};

/** Dev only: forgets the access token in memory so the next request walks the 401 → refresh path. */
export async function expireAccessTokenForDev(): Promise<void> {
  const pair = await loadTokens();
  if (pair) tokens = { ...pair, accessToken: 'expired-by-dev' };
  log(pair ? 'dev: pristupni token namerno pokvaren' : 'dev: nema tokena za kvarenje');
}

export const api = createClient<paths>({ baseUrl: API_URL });
api.use(auth);

/**
 * Turns whatever a call returned into data or a throw, so screens read one shape. TanStack Query
 * wants a rejected promise for a failure; `openapi-fetch` hands back both halves instead.
 *
 * The type is inferred from the call rather than declared: the generated document already knows
 * what each route answers, and restating it here would be a second source of truth that can lie.
 */
export async function unwrap<R extends { data?: unknown; error?: unknown; response: Response }>(
  result: Promise<R>,
): Promise<NonNullable<R['data']>> {
  const { data, error, response } = await result;
  if (data !== undefined) return data as NonNullable<R['data']>;

  const body = error as { code?: string; message?: string; requestId?: string } | undefined;
  throw new ApiError(
    response.status,
    body?.code ?? 'UNKNOWN',
    body?.message ?? messageFor(response.status),
    body?.requestId,
  );
}

/** A last resort: the backend names its errors, and this only covers a server that said nothing. */
function messageFor(status: number): string {
  switch (status) {
    case 401:
      return 'Sesija je istekla. Prijavi se ponovo.';
    case 403:
      return 'Nemaš pristup ovim podacima.';
    case 404:
      return 'Nema toga.';
    case 409:
      return 'Stanje se promenilo u međuvremenu. Pokušaj ponovo.';
    case 429:
      return 'Previše pokušaja. Sačekaj malo pa probaj opet.';
    default:
      return status >= 500 ? 'Server trenutno ne odgovara.' : 'Zahtev nije prošao.';
  }
}
