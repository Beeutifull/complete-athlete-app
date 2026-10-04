import { describe, expect, it } from 'vitest';
import { enqueue, flush, isNetworkError, type OutboxEntry, type SendResult } from './outbox-core';

const entry = (setId: string, kg: number, at = '2026-09-28T18:00:00.000Z'): OutboxEntry => ({
  id: `${setId}-${kg}`,
  workoutId: 'w1',
  setId,
  body: { actualKg: kg, actualReps: 5, completed: true },
  at,
});

describe('outbox — serije koje čekaju mrežu', () => {
  it('druga prijava iste serije zamenjuje prvu, redosled ostalih ostaje', () => {
    const list = enqueue(enqueue([], entry('s1', 80)), entry('s2', 82.5));
    const next = enqueue(list, entry('s1', 85));
    expect(next.map((e) => [e.setId, e.body.actualKg])).toEqual([
      ['s2', 82.5],
      ['s1', 85],
    ]);
  });

  it('šalje po redu i staje na prvoj mreži koja ne radi', async () => {
    const list = [entry('s1', 80), entry('s2', 82.5), entry('s3', 85)];
    const answers: SendResult[] = ['sent', 'offline', 'sent'];
    const seen: string[] = [];
    const out = await flush(list, async (e) => {
      seen.push(e.setId);
      return answers.shift() ?? 'sent';
    });
    expect(seen).toEqual(['s1', 's2']);
    expect(out.sent).toBe(1);
    expect(out.remaining.map((e) => e.setId)).toEqual(['s2', 's3']);
  });

  it('odbijenu seriju ispušta i nastavlja sa sledećom', async () => {
    const list = [entry('s1', 80), entry('s2', 82.5)];
    const out = await flush(list, async (e) => (e.setId === 's1' ? 'refused' : 'sent'));
    expect(out).toEqual({ remaining: [], sent: 1, dropped: 1 });
  });

  it('prepoznaje pad mreže, ne odgovor servera', () => {
    expect(isNetworkError(new TypeError('Network request failed'))).toBe(true);
    const api = Object.assign(new Error('not found'), { status: 404 });
    expect(isNetworkError(api)).toBe(false);
  });
});
