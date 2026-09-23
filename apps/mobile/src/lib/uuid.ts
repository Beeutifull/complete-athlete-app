/**
 * A v4 UUID for ids the client mints itself (pain reports: a retry with the same id is the same
 * report, not a second one). Hermes has no `crypto.randomUUID`, so this falls back to
 * `Math.random`, which is fine for an idempotency key — it only has to be unique, not secret.
 */
export function uuid(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = Math.floor(Math.random() * 16);
    const v = ch === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
