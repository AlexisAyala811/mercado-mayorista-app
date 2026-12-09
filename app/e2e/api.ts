// Spec 034: direct calls to the real API, to prepare data and to check that
// what a screen saved really reached the server and the database.
import { request, type APIRequestContext } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const apiUrl = process.env.E2E_API_URL ?? 'http://127.0.0.1:3100/api/v1';
export const sessionFile = 'e2e-results/.sesion.json';
export const seedFile = 'e2e-results/.semilla.json';

export type Seed = {
  buyer: { id: string; name: string };
  provider: { id: string; name: string };
  varieties: Array<{ id: string; name: string }>;
  plate: string;
};

export const readSeed = () => JSON.parse(readFileSync(seedFile, 'utf8')) as Seed;

/** The token of the session the browser already has: no extra sign-in. */
export function storedToken() {
  const state = JSON.parse(readFileSync(sessionFile, 'utf8')) as {
    origins: Array<{ localStorage: Array<{ name: string; value: string }> }>;
  };
  const value = state.origins.flatMap((origin) => origin.localStorage).find((item) => item.name === 'mercado.session.v1')?.value;
  if (!value) throw new Error('La sesión guardada no tiene token.');
  return (JSON.parse(value) as { accessToken: string }).accessToken;
}

export async function apiAs(token: string) {
  const context: APIRequestContext = await request.newContext({ extraHTTPHeaders: { Authorization: `Bearer ${token}` } });
  const call = async <T>(method: 'get' | 'post' | 'patch' | 'delete', path: string, body?: object, expected?: number) => {
    const response = await context[method](`${apiUrl}${path}`, body ? { data: body } : undefined);
    const ok = expected ? response.status() === expected : response.ok();
    if (!ok) throw new Error(`${method.toUpperCase()} ${path} respondió ${response.status()}: ${await response.text()}`);
    return (response.status() === 204 ? undefined : await response.json()) as T;
  };
  return {
    get: <T = any>(path: string) => call<T>('get', path),
    post: <T = any>(path: string, body: object) => call<T>('post', path, body),
    patch: <T = any>(path: string, body: object) => call<T>('patch', path, body),
    /** The status only, to check that the server refuses what it must. */
    status: async (method: 'get' | 'post' | 'patch' | 'delete', path: string, body?: object) =>
      (await context[method](`${apiUrl}${path}`, body ? { data: body } : undefined)).status(),
    dispose: () => context.dispose(),
  };
}

export type Api = Awaited<ReturnType<typeof apiAs>>;

export const operationId = () => randomUUID();
export const limaDate = (offsetDays = 0) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date(Date.now() + offsetDays * 86_400_000));
/** A suffix that keeps names unique when a run repeats over the same base. */
export const unique = () => randomUUID().slice(0, 6);
