import { createHash } from 'node:crypto';
import { isIP } from 'node:net';

type LimitedRequest = {
  headers?: Record<string, unknown>;
  ip?: string;
  originalUrl?: string;
};

// Spec 036 (RQ-36-02): several tablets of a market share one public address, so
// a limit per address made each of them spend the others' requests. The ordinary
// limit is counted per session; a second, much higher one stays per address.
// Signing in and changing the password remain per address: whoever tries
// passwords must not get a new allowance by inventing a token.
//
// Spec 038 (RQ-38-02): behind a CDN and the proxy of the host, request.ip is one
// of those proxies, so every client shared its counts. When the deployment names
// the header in which its CDN writes the client address, that one is used. It
// must stay unset where clients can reach the API directly: they could write it.
export function rateLimitTrackers(clientAddressHeader = '') {
  const clientAddress = (request: LimitedRequest) => {
    const informed = clientAddressHeader ? request.headers?.[clientAddressHeader] : undefined;
    return typeof informed === 'string' && isIP(informed) ? informed : (request.ip ?? 'unknown');
  };
  const addressTracker = (request: LimitedRequest) => `address:${clientAddress(request)}`;
  const sessionTracker = (request: LimitedRequest) => {
    const header = request.headers?.['authorization'];
    const token = typeof header === 'string' ? /^Bearer (\S+)$/.exec(header)?.[1] : undefined;
    const credentials = (request.originalUrl ?? '').split('?')[0]!.includes('/auth/');
    if (!token || credentials) return addressTracker(request);
    // Only a digest is kept in the limiter's memory, never the token.
    return `session:${createHash('sha256').update(token).digest('base64url')}`;
  };
  return { addressTracker, sessionTracker };
}
