/**
 * Expo installs its own `fetch` (expo/fetch) but leaves React Native's `Response` class as the
 * global one, so what `fetch` returns here is not an `instanceof Response` — and `openapi-fetch`
 * checks exactly that before accepting a replaced response. Repacked into the global class, the
 * same status, headers and body pass the check.
 */
export async function asGlobalResponse(res: Response): Promise<Response> {
  // Checked through `unknown`: on the declared type TypeScript would narrow the rest to `never`.
  const given: unknown = res;
  if (given instanceof Response) return given;
  const headers: Record<string, string> = {};
  res.headers.forEach((value, key) => {
    headers[key] = value;
  });
  const empty = res.status === 204 || res.status === 205 || res.status === 304;
  return new Response(empty ? null : await res.text(), {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}
