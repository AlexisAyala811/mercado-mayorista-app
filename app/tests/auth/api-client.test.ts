import { createSession, getCurrentSession, subscribeToUnauthorizedResponse } from '../../src/services/api/api-client';
import { parseStoredSession } from '../../src/domain/auth/session';

describe('identity API client', () => {
  const originalUrl = process.env.EXPO_PUBLIC_API_URL;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_URL = 'http://localhost:3000/api/v1/';
    jest.restoreAllMocks();
  });

  afterAll(() => {
    process.env.EXPO_PUBLIC_API_URL = originalUrl;
  });

  it('creates a session using the versioned contract without retaining credentials', async () => {
    const payload = {
      accessToken: 'opaque-token',
      expiresAt: '2026-10-01T12:00:00.000Z',
      user: {
        businessId: 'business',
        businessName: 'Mercado',
        expiresAt: '2026-10-01T12:00:00.000Z',
        role: 'wholesaler',
        sessionId: 'session',
        userId: 'user',
        username: 'mayorista',
      },
    };
    const loginResponse = {
      accessToken: payload.accessToken,
      expiresAt: payload.expiresAt,
      user: { businessId: 'business', role: 'wholesaler', userId: 'user', username: 'mayorista' },
    };
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(loginResponse), { status: 201 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(payload.user), { status: 200 }));

    const created = await createSession('mayorista', 'secreto');
    expect(created).toEqual(payload);
    expect(parseStoredSession(JSON.stringify(created))).toEqual(payload);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/v1/auth/sessions',
      expect.objectContaining({
        body: JSON.stringify({ password: 'secreto', username: 'mayorista' }),
        method: 'POST',
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(2,
      'http://localhost:3000/api/v1/auth/session',
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer opaque-token' }) }),
    );
  });

  it('does not expose a restorable session when central identity cannot be loaded', async () => {
    jest.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ accessToken: 'opaque-token', expiresAt: '2026-10-01T12:00:00.000Z', user: {} }), { status: 201 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: 'No disponible.' }), { status: 503 }));
    await expect(createSession('mayorista', 'secreto')).rejects.toMatchObject({ status: 503 });
  });

  it('sends the opaque bearer token and preserves the server request id on errors', async () => {
    const onUnauthorized = jest.fn();
    const unsubscribe = subscribeToUnauthorizedResponse(onUnauthorized);
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          message: 'Sesión no válida.',
          requestId: 'request-123',
          statusCode: 401,
        }),
        { status: 401 },
      ),
    );
    await expect(getCurrentSession('opaque-token')).rejects.toMatchObject({
      message: 'Sesión no válida.',
      requestId: 'request-123',
      status: 401,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/v1/auth/session',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer opaque-token' }),
      }),
    );
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).toHaveBeenCalledWith('opaque-token');
    unsubscribe();
  });

  it('does not expire an existing session when login credentials are rejected', async () => {
    const onUnauthorized = jest.fn();
    const unsubscribe = subscribeToUnauthorizedResponse(onUnauthorized);
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Credenciales no válidas.' }), { status: 401 }),
    );

    await expect(createSession('mayorista', 'incorrecta')).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).not.toHaveBeenCalled();
    unsubscribe();
  });
});

// Spec 011, CL-ST36.
describe('API address and cancellation', () => {
  const { apiRequest, isAllowedApiUrl, ApiUnavailableError, FIRST_ATTEMPT_MS, WAKE_UP_ATTEMPT_MS } = jest.requireActual('../../src/services/api/api-client') as typeof import('../../src/services/api/api-client');
  const originalUrl = process.env.EXPO_PUBLIC_API_URL;
  afterEach(() => { process.env.EXPO_PUBLIC_API_URL = originalUrl; jest.restoreAllMocks(); });

  it('accepts HTTP only in development or when a test build says so on purpose', () => {
    expect(isAllowedApiUrl('https://api.example.pe/api/v1', { development: false, allowInsecure: false })).toBe(true);
    expect(isAllowedApiUrl('http://192.168.0.10:3100/api/v1', { development: false, allowInsecure: false })).toBe(false);
    expect(isAllowedApiUrl('http://192.168.0.10:3100/api/v1', { development: true, allowInsecure: false })).toBe(true);
    expect(isAllowedApiUrl('http://192.168.0.10:3100/api/v1', { development: false, allowInsecure: true })).toBe(true);
    expect(isAllowedApiUrl('ftp://api.example.pe', { development: true, allowInsecure: true })).toBe(false);
  });

  it('cancels the request when the caller aborts it', async () => {
    process.env.EXPO_PUBLIC_API_URL = 'http://localhost:3000/api/v1';
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation((_input, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    }));
    const controller = new AbortController();
    const request = apiRequest('/health', { signal: controller.signal });
    controller.abort();
    await expect(request).rejects.toBeInstanceOf(ApiUnavailableError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  describe('spec 028: a sleeping server gets one longer attempt', () => {
    const hanging = (_input: unknown, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    });

    beforeEach(() => { process.env.EXPO_PUBLIC_API_URL = 'https://api.example.pe/api/v1'; jest.useFakeTimers(); });
    afterEach(() => jest.useRealTimers());

    it('retries once with the wake-up wait after the first 12 s and returns its answer', async () => {
      const fetchMock = jest.spyOn(globalThis, 'fetch')
        .mockImplementationOnce(hanging as typeof fetch)
        .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'ok' }), { status: 200 }));
      const request = apiRequest<{ status: string }>('/health');
      await jest.advanceTimersByTimeAsync(FIRST_ATTEMPT_MS);
      await expect(request).resolves.toEqual({ status: 'ok' });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('reports the server as unavailable when the wake-up attempt also runs out', async () => {
      const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(hanging as typeof fetch);
      const request = apiRequest('/health');
      const outcome = expect(request).rejects.toBeInstanceOf(ApiUnavailableError);
      await jest.advanceTimersByTimeAsync(FIRST_ATTEMPT_MS);
      await jest.advanceTimersByTimeAsync(WAKE_UP_ATTEMPT_MS);
      await outcome;
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('does not retry a request that failed for another reason', async () => {
      const fetchMock = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network request failed'));
      await expect(apiRequest('/health')).rejects.toBeInstanceOf(ApiUnavailableError);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });
});
