/**
 * The outbox, without the phone: a list of set logs that could not reach the server, and the
 * rules for sending them later. Pure, so it is tested with a fake sender and a fake clock.
 *
 * Rules (document 06, „serije koje upišeš čekaju"):
 * - Entries are sent in the order they were logged; a later set must not overtake an earlier one.
 * - A network failure stops the flush and keeps everything from that point; the next flush retries.
 * - A server refusal (4xx) drops that one entry — the set does not exist any more, or the
 *   workout is closed — and continues, because the sets after it may still be valid.
 * - The same set logged twice keeps only the latest values: the second entry replaces the first.
 */
export interface OutboxEntry {
  id: string;
  workoutId: string;
  setId: string;
  body: Record<string, unknown>;
  /** ISO time the athlete logged it; shown in the banner as „od 18:42". */
  at: string;
}

export type SendResult = 'sent' | 'refused' | 'offline';

export function enqueue(list: readonly OutboxEntry[], entry: OutboxEntry): OutboxEntry[] {
  const without = list.filter((e) => !(e.workoutId === entry.workoutId && e.setId === entry.setId));
  return [...without, entry];
}

/**
 * Sends what it can and returns what is left. `send` says whether the server took the entry,
 * refused it, or could not be reached; only the last stops the run.
 */
export async function flush(
  list: readonly OutboxEntry[],
  send: (entry: OutboxEntry) => Promise<SendResult>,
): Promise<{ remaining: OutboxEntry[]; sent: number; dropped: number }> {
  const remaining: OutboxEntry[] = [];
  let sent = 0;
  let dropped = 0;
  let blocked = false;
  for (const entry of list) {
    if (blocked) {
      remaining.push(entry);
      continue;
    }
    const result = await send(entry);
    if (result === 'sent') sent += 1;
    else if (result === 'refused') dropped += 1;
    else {
      blocked = true;
      remaining.push(entry);
    }
  }
  return { remaining, sent, dropped };
}

/** A fetch that never reached a server: no status, only a thrown TypeError from the runtime. */
export function isNetworkError(e: unknown): boolean {
  return (
    e instanceof TypeError ||
    (e instanceof Error && /network|fetch/i.test(e.message) && !('status' in e))
  );
}
