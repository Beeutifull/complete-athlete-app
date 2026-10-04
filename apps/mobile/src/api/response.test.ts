import { describe, expect, it } from 'vitest';
import { asGlobalResponse } from './response';

/** What expo/fetch hands back: looks like a Response, is not an instance of the global class. */
function foreignResponse(status: number, body: string, headers: Record<string, string>) {
  return {
    status,
    statusText: status === 200 ? 'OK' : '',
    headers: new Headers(headers),
    text: async () => body,
  } as unknown as Response;
}

describe('asGlobalResponse — odgovor ponovnog poziva posle refresh-a', () => {
  it('globalni Response vraća netaknut', async () => {
    const given = new Response('{"a":1}', { status: 200 });
    expect(await asGlobalResponse(given)).toBe(given);
  });

  it('tuđi odgovor prepakuje u globalni Response sa istim statusom, zaglavljima i telom', async () => {
    const out = await asGlobalResponse(
      foreignResponse(200, '{"athletes":[]}', {
        'content-type': 'application/json',
        'x-request-id': 'r1',
      }),
    );
    expect(out).toBeInstanceOf(Response);
    expect(out.status).toBe(200);
    expect(out.headers.get('x-request-id')).toBe('r1');
    expect(await out.json()).toEqual({ athletes: [] });
  });

  it('204 prepakuje bez tela, jer Response za 204 ne sme imati telo', async () => {
    const out = await asGlobalResponse(foreignResponse(204, '', {}));
    expect(out.status).toBe(204);
    expect(await out.text()).toBe('');
  });
});
