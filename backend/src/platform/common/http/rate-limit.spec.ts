import { rateLimitTrackers } from './rate-limit.js';

const { addressTracker, sessionTracker } = rateLimitTrackers();

const request = (url: string, token?: string, ip = '203.0.113.7') => ({
  headers: token ? { authorization: `Bearer ${token}` } : {},
  ip,
  originalUrl: url,
});

describe('rate limit trackers', () => {
  it('gives each session its own count behind one shared address', () => {
    const first = sessionTracker(request('/api/v1/sales', 'token-a'));
    const second = sessionTracker(request('/api/v1/sales', 'token-b'));
    expect(first).not.toBe(second);
    expect(sessionTracker(request('/api/v1/sales', 'token-a', '198.51.100.4'))).toBe(first);
  });

  it('never keeps the token itself', () => {
    expect(sessionTracker(request('/api/v1/sales', 'secret-token'))).not.toContain('secret-token');
  });

  it('counts requests without a session by address', () => {
    expect(sessionTracker(request('/api/v1/sales'))).toBe('address:203.0.113.7');
  });

  // An invented token must not buy new attempts at a password.
  it.each(['/api/v1/auth/sessions', '/api/v1/auth/password?x=1'])('keeps %s per address even with a token', (url) => {
    expect(sessionTracker(request(url, 'invented'))).toBe('address:203.0.113.7');
  });

  const behindCdn = (informed?: string) => ({ headers: informed ? { 'cf-connecting-ip': informed } : {}, ip: '10.20.0.1', originalUrl: '/api/v1/sales' });

  it('counts by the address the CDN informs when the deployment names its header', () => {
    const trackers = rateLimitTrackers('cf-connecting-ip');
    expect(trackers.addressTracker(behindCdn('203.0.113.10'))).toBe('address:203.0.113.10');
    expect(trackers.sessionTracker(behindCdn('2001:db8::7'))).toBe('address:2001:db8::7');
  });

  it.each([undefined, 'no-es-una-direccion', '203.0.113.10, 10.0.0.1'])('falls back to the connection address when the header says %s', (informed) => {
    expect(rateLimitTrackers('cf-connecting-ip').addressTracker(behindCdn(informed))).toBe('address:10.20.0.1');
  });

  it('ignores the header unless the deployment names it', () => {
    expect(addressTracker(behindCdn('203.0.113.10'))).toBe('address:10.20.0.1');
  });

  it('keeps the ceiling per address whatever the session', () => {
    expect(addressTracker(request('/api/v1/sales', 'token-a'))).toBe(addressTracker(request('/api/v1/sales', 'token-b')));
  });
});
