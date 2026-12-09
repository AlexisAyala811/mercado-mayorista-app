import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { AuthenticatedSession } from '@/domain/auth/session';
import { clearStoredSession, readStoredSession, writeStoredSession } from '@/services/storage/session-storage';

jest.mock('expo-secure-store', () => ({
  deleteItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
}));

// CL-06: the session lives in the device's secure storage; on the web preview,
// in localStorage. A damaged value never becomes a session.
const key = 'mercado.session.v1';
const session: AuthenticatedSession = {
  accessToken: 'opaque-token',
  expiresAt: '2026-12-02T18:00:00.000Z',
  user: {
    businessId: 'business', businessName: 'Mercado', expiresAt: '2026-12-02T18:00:00.000Z',
    role: 'wholesaler', sessionId: 'session', userId: 'user', username: 'mayorista',
  },
};
const setPlatform = (os: string) => Object.defineProperty(Platform, 'OS', { configurable: true, value: os });
const web = globalThis as { localStorage?: unknown };
const original = web.localStorage;

beforeEach(() => jest.clearAllMocks());
afterEach(() => {
  if (original === undefined) delete web.localStorage;
  else web.localStorage = original;
});

describe('session storage on the tablet', () => {
  beforeEach(() => setPlatform('android'));

  it('writes the session only to secure storage', async () => {
    await writeStoredSession(session);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(key, JSON.stringify(session));
  });

  it('reads back the stored session', async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(session));
    await expect(readStoredSession()).resolves.toEqual(session);
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith(key);
  });

  it.each([null, '', 'not json', '{"accessToken":"x"}', JSON.stringify({ ...session, user: { ...session.user, role: 'owner' } })])(
    'gives no session for the damaged or foreign value %p',
    async (value) => {
      jest.mocked(SecureStore.getItemAsync).mockResolvedValue(value);
      await expect(readStoredSession()).resolves.toBeNull();
    },
  );

  it('deletes the session from secure storage when it is cleared', async () => {
    await clearStoredSession();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(key);
  });

  it('does not hide a failure of the secure storage', async () => {
    jest.mocked(SecureStore.setItemAsync).mockRejectedValue(new Error('keystore unavailable'));
    await expect(writeStoredSession(session)).rejects.toThrow('keystore unavailable');
  });
});

describe('session storage on the web preview', () => {
  beforeEach(() => setPlatform('web'));

  it('uses localStorage and never the secure store', async () => {
    const values = new Map<string, string>();
    web.localStorage = {
      getItem: (name: string) => values.get(name) ?? null,
      removeItem: (name: string) => values.delete(name),
      setItem: (name: string, value: string) => values.set(name, value),
    };
    await writeStoredSession(session);
    await expect(readStoredSession()).resolves.toEqual(session);
    await clearStoredSession();
    await expect(readStoredSession()).resolves.toBeNull();
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  });

  it('works without localStorage instead of failing', async () => {
    delete web.localStorage;
    await expect(writeStoredSession(session)).resolves.toBeUndefined();
    await expect(readStoredSession()).resolves.toBeNull();
    await expect(clearStoredSession()).resolves.toBeUndefined();
  });
});
