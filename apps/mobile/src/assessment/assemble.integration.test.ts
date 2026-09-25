import { describe, expect, it } from 'vitest';
import { nextDate } from '../plan/schedule';
import { assemble } from './assemble';
import { FULL_DRAFT } from './fixtures';

/**
 * The real API on the developer's machine validates the assembled body with the same zod
 * schemas the app's types were generated from. Skipped when nothing listens on the port.
 */
const API = process.env.API_URL ?? 'http://localhost:3100';

async function reachable(): Promise<boolean> {
  try {
    const r = await fetch(`${API}/programs`, { signal: AbortSignal.timeout(1500) });
    return r.status === 401 || r.ok;
  } catch {
    return false;
  }
}

describe('procena protiv lokalnog API-ja', async () => {
  const up = await reachable();
  it.skipIf(!up)('registracija → atleta → POST procena → izvedeni parametri', async () => {
    const email = `vitest-${Date.now()}@test.local`;
    const password = 'Lozinka-1234567';
    const reg = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    expect(reg.status).toBe(201);
    const { accessToken } = (await reg.json()) as { accessToken: string };
    const auth = { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' };

    const ath = await fetch(`${API}/athletes`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({
        displayName: 'Vitest',
        timezone: 'Europe/Belgrade',
        profile: { equipment: ['barbell', 'bike'], restrictions: ['acl_left'] },
      }),
    });
    expect(ath.status).toBe(201);
    const { id } = (await ath.json()) as { id: string };

    const { body } = assemble(FULL_DRAFT, 'Europe/Belgrade');
    if (!body) throw new Error('fixture must assemble');
    const res = await fetch(`${API}/athletes/${id}/assessments`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as {
      derived?: {
        e1rm: Record<string, number>;
        trainingStatus: string;
        skillLevels: Record<string, number>;
      };
      message?: string;
      issues?: unknown;
    };
    expect(res.status, JSON.stringify(json)).toBe(201);
    // Isti broj koji aplikacija pokazuje u „Zašto": 82,5 × 6 @ 7,5 → 107.
    expect(json.derived?.e1rm.back_squat).toBe(107);
    expect(json.derived?.e1rm.romanian_deadlift).toBe(131);
    // ACL levo bez saglasnosti „strength" → prelaz iz rehabilitacije, ne povratnik (engine derive.ts).
    expect(json.derived?.trainingStatus).toBe('REHAB_TRANSITION');
    expect(json.derived?.skillLevels.pull_up).toBeGreaterThan(0);

    // B6: dodela plana — sledeći ponedeljak, podrazumevana mapa dana šablona.
    const list = (await (await fetch(`${API}/programs`, { headers: auth })).json()) as {
      programs: { id: string; version: string }[];
    };
    const program = list.programs[0];
    if (!program) throw new Error('no published program');
    const monday = nextDate(new Date().toISOString().slice(0, 10), 'MON');
    const assign = await fetch(`${API}/athletes/${id}/assignments`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({
        templateId: program.id,
        templateVersion: program.version,
        startDate: monday,
      }),
    });
    const assigned = (await assign.json()) as {
      status?: string;
      startDate?: string;
      dayMapping?: Record<string, string>;
      message?: string;
    };
    expect(assign.status, JSON.stringify(assigned)).toBe(201);
    expect(assigned.status).toBe('ACTIVE');
    expect(assigned.startDate).toBe(monday);
    expect(assigned.dayMapping?.A).toBe('MON');

    // Utorak kao start uz mapu koja počinje ponedeljkom API odbija — aplikacija zato nudi samo ponedeljke.
    const bad = await fetch(`${API}/athletes/${id}/assignments`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ templateId: program.id, startDate: nextDate(monday, 'TUE') }),
    });
    expect([400, 409]).toContain(bad.status);

    // D5: jutarnja težina — upis pa pregled sa prosekom koji server računa.
    const logged = await fetch(`${API}/athletes/${id}/body-logs`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ weightKg: 82.4, waistCm: 86 }),
    });
    expect(logged.status).toBe(201);
    const hist = (await (
      await fetch(`${API}/athletes/${id}/body-logs`, { headers: auth })
    ).json()) as {
      entries: { weightKg: number | null }[];
      summary: { weight: { average: number | null; entries: number } };
    };
    expect(hist.entries).toHaveLength(1);
    expect(hist.summary.weight.entries).toBe(1);

    // E5: brisanje naloga traži lozinku i briše sve; posle toga token više ne važi.
    const wrong = await fetch(`${API}/auth/me`, {
      method: 'DELETE',
      headers: auth,
      body: JSON.stringify({ password: 'pogresna-lozinka-123' }),
    });
    expect(wrong.status).toBe(401);
    const gone = await fetch(`${API}/auth/me`, {
      method: 'DELETE',
      headers: auth,
      body: JSON.stringify({ password }),
    });
    expect(gone.status).toBe(204);
    // Pristupni token je bez stanja i važi do isteka; atlete više nema (API beleška: 200 + []).
    const after = await fetch(`${API}/athletes`, { headers: auth });
    expect([200, 401]).toContain(after.status);
    if (after.status === 200) expect(await after.json()).toEqual([]);
  });
});
