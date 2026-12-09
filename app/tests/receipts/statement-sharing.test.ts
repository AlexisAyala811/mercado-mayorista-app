import { fetch } from 'expo/fetch';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { ApiError, ApiUnavailableError } from '@/services/api/api-client';
import { downloadStatement, openStatementShare, releaseStatementUri, type StatementFile } from '@/services/receipts/statement-sharing';

const mockCreate = jest.fn();
const mockWrite = jest.fn();
jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  File: jest.fn().mockImplementation((_directory: string, name: string) => ({ create: mockCreate, uri: `file:///cache/${name}`, write: mockWrite })),
}));
jest.mock('@/services/api/api-client', () => ({
  ...jest.requireActual<object>('@/services/api/api-client'),
  getApiBaseUrl: () => 'http://test/api/v1',
}));

// Spec 009 (HU16, T943): the statement is downloaded with the session token and
// handed to the system share sheet; nothing claims it was delivered.
type FetchResult = Awaited<ReturnType<typeof fetch>>;
const bytes = new Uint8Array([37, 80, 68, 70]);
const ok = { bytes: async () => bytes, ok: true } as unknown as FetchResult;
const setPlatform = (os: string) => Object.defineProperty(Platform, 'OS', { configurable: true, value: os });

beforeEach(() => {
  jest.clearAllMocks();
  setPlatform('android');
  jest.mocked(Sharing.isAvailableAsync).mockResolvedValue(true);
});

describe('downloading a buyer statement', () => {
  it('asks for the file of that buyer with the token and keeps it in the cache', async () => {
    jest.mocked(fetch).mockResolvedValue(ok);

    const file = await downloadStatement('pdf', 'buyer/1', 'token', 'EC 2026/0001');

    expect(fetch).toHaveBeenCalledWith('http://test/api/v1/receipts/buyer-statements/buyer%2F1.pdf', {
      headers: { Accept: 'application/pdf', Authorization: 'Bearer token' },
    });
    // Characters that are not safe in a file name are replaced.
    expect(file).toEqual({ filename: 'EC-2026-0001.pdf', mimeType: 'application/pdf', sizeBytes: 4, uri: 'file:///cache/EC-2026-0001.pdf' });
    expect(mockCreate).toHaveBeenCalledWith({ overwrite: true });
    expect(mockWrite).toHaveBeenCalledWith(bytes);
  });

  it('keeps the server status and code of a refused statement and writes no file', async () => {
    jest.mocked(fetch).mockResolvedValue({ json: async () => ({ code: 'statement-inconsistent' }), ok: false, status: 409 } as unknown as FetchResult);

    await expect(downloadStatement('png', 'buyer', 'token', 'EC-1')).rejects.toMatchObject({ code: 'statement-inconsistent', status: 409 });
    expect(mockWrite).not.toHaveBeenCalled();
  });

  it('reports a refusal whose body is not JSON', async () => {
    jest.mocked(fetch).mockResolvedValue({ json: async () => { throw new Error('html'); }, ok: false, status: 502 } as unknown as FetchResult);

    const failure = await downloadStatement('pdf', 'buyer', 'token', 'EC-1').catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({ code: undefined, status: 502 });
  });

  it('reports the server as unreachable when the network fails', async () => {
    jest.mocked(fetch).mockRejectedValue(new TypeError('network'));
    await expect(downloadStatement('pdf', 'buyer', 'token', 'EC-1')).rejects.toBeInstanceOf(ApiUnavailableError);
  });

  it('serves the web preview from a blob address that can be released', async () => {
    setPlatform('web');
    jest.mocked(fetch).mockResolvedValue(ok);
    const create = jest.fn(() => 'blob:statement');
    const revoke = jest.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });

    const file = await downloadStatement('png', 'buyer', 'token', 'EC-1');
    expect(file).toMatchObject({ mimeType: 'image/png', uri: 'blob:statement' });
    expect(mockWrite).not.toHaveBeenCalled();

    releaseStatementUri(file.uri);
    releaseStatementUri('file:///cache/EC-1.png');
    expect(revoke).toHaveBeenCalledTimes(1);
    expect(revoke).toHaveBeenCalledWith('blob:statement');
  });
});

describe('sharing a buyer statement', () => {
  const file: StatementFile = { filename: 'EC-1.pdf', mimeType: 'application/pdf', sizeBytes: 4, uri: 'file:///cache/EC-1.pdf' };

  it('opens the system share sheet with the file and the buyer in the title', async () => {
    await openStatementShare(file, 'Comprador QA');
    expect(Sharing.shareAsync).toHaveBeenCalledWith(file.uri, { UTI: 'com.adobe.pdf', dialogTitle: 'Enviar estado de cuenta a Comprador QA', mimeType: 'application/pdf' });
  });

  it('declares the image type for the picture of the statement', async () => {
    await openStatementShare({ ...file, mimeType: 'image/png' }, 'Comprador QA');
    expect(Sharing.shareAsync).toHaveBeenCalledWith(file.uri, expect.objectContaining({ UTI: 'public.png' }));
  });

  it('says so when the device cannot share files', async () => {
    jest.mocked(Sharing.isAvailableAsync).mockResolvedValue(false);
    await expect(openStatementShare(file, 'Comprador QA')).rejects.toThrow('no está disponible');
    expect(Sharing.shareAsync).not.toHaveBeenCalled();
  });
});
