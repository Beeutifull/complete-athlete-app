import * as SecureStore from 'expo-secure-store';

const ACCESS = 'ca.access';
const REFRESH = 'ca.refresh';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/**
 * Tokens live in the device keychain, never in plain storage. The refresh token is the one that
 * matters: it is long-lived, and a copy of it is a copy of the account.
 *
 * Reads are wrapped because the keychain can refuse — a locked device, a restore onto new hardware
 * — and a throw here would leave the app unable to start rather than merely signed out.
 */
export async function readTokens(): Promise<TokenPair | null> {
  try {
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS),
      SecureStore.getItemAsync(REFRESH),
    ]);
    return accessToken && refreshToken ? { accessToken, refreshToken } : null;
  } catch {
    return null;
  }
}

export async function writeTokens(pair: TokenPair): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS, pair.accessToken, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    }),
    SecureStore.setItemAsync(REFRESH, pair.refreshToken, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    }),
  ]);
}

export async function clearTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS).catch(() => undefined),
    SecureStore.deleteItemAsync(REFRESH).catch(() => undefined),
  ]);
}
