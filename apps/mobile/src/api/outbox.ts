import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';
import { uuid } from '../lib/uuid';
import { ApiError } from './client';
import { workouts } from './endpoints';
import { enqueue, flush, isNetworkError, type OutboxEntry } from './outbox-core';

/**
 * The outbox on the phone: the entries live in a file so a killed app does not lose a set, and
 * the count is a store React screens subscribe to. One flush at a time; anyone may ask for one.
 */
const file = () => new File(Paths.document, 'outbox.json');

let entries: OutboxEntry[] = [];
let loaded = false;
let flushing: Promise<number> | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  for (const l of listeners) l();
}

async function load(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    const f = file();
    if (f.exists) entries = JSON.parse(await f.text()) as OutboxEntry[];
  } catch {
    entries = [];
  }
  notify();
}

function persist(): void {
  try {
    const f = file();
    if (!f.exists) f.create();
    f.write(JSON.stringify(entries));
  } catch {
    // The in-memory list still carries the session; the file is the backup, not the truth.
  }
}

/** Logs a set, or keeps it for later when the server cannot be reached. */
export async function logSetOrQueue(
  workoutId: string,
  setId: string,
  body: OutboxEntry['body'],
): Promise<{ queued: boolean }> {
  await load();
  try {
    await workouts.logSet(workoutId, setId, body as Parameters<typeof workouts.logSet>[2]);
    return { queued: false };
  } catch (e) {
    if (!isNetworkError(e)) throw e;
    entries = enqueue(entries, {
      id: uuid(),
      workoutId,
      setId,
      body,
      at: new Date().toISOString(),
    });
    persist();
    notify();
    return { queued: true };
  }
}

/** Tries to send everything waiting; returns how many are still waiting. */
export function flushOutbox(): Promise<number> {
  if (flushing) return flushing;
  flushing = (async () => {
    await load();
    if (entries.length === 0) return 0;
    const out = await flush(entries, async (entry) => {
      try {
        await workouts.logSet(
          entry.workoutId,
          entry.setId,
          entry.body as Parameters<typeof workouts.logSet>[2],
        );
        return 'sent';
      } catch (e) {
        if (isNetworkError(e)) return 'offline';
        if (e instanceof ApiError && e.status >= 500) return 'offline';
        return 'refused';
      }
    });
    entries = out.remaining;
    persist();
    notify();
    return entries.length;
  })().finally(() => {
    flushing = null;
  });
  return flushing;
}

export function pendingFor(workoutId: string): OutboxEntry[] {
  return entries.filter((e) => e.workoutId === workoutId);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  void load();
  return () => listeners.delete(listener);
}

/** How many sets wait for the network, for the whole app or one workout. */
export function useOutboxCount(workoutId?: string): number {
  return useSyncExternalStore(
    subscribe,
    () => (workoutId ? pendingFor(workoutId).length : entries.length),
    () => 0,
  );
}
