import { apiRequest } from '@/services/api/api-client';
import { listAllReportRows, listTopParties } from '@/services/api/report-rows-api';

jest.mock('@/services/api/api-client', () => ({ apiRequest: jest.fn() }));
beforeEach(() => jest.resetAllMocks());

const period = { from: '2026-11-01', operation: 'purchase', to: '2026-11-09' } as const;
const page = (items: unknown[], total: number) => ({ items, total: String(total) });

// Spec 036 (RQ-36-08): the ranking arrives summed, in a single bounded request.
it('asks the server for the first providers or buyers already summed', async () => {
  const party = { id: 'p1', name: 'Aurelio', operations: '2', sacks: '8', weight: '300.000', balance: '0' };
  jest.mocked(apiRequest).mockResolvedValue(page([party], 1));

  expect(await listTopParties('session', period)).toEqual([party]);

  expect(apiRequest).toHaveBeenCalledTimes(1);
  const [path, options] = jest.mocked(apiRequest).mock.calls[0]!;
  const query = new URLSearchParams(String(path).split('?')[1]);
  expect(String(path)).toMatch(/^\/reports\/rows\?/);
  expect(Object.fromEntries(query)).toEqual({ from: '2026-11-01', limit: '4', offset: '0', operation: 'purchase', report: 'party', to: '2026-11-09' });
  expect(options).toEqual({ token: 'session' });
});

it('reads every row of a report 100 at a time until the total', async () => {
  jest.mocked(apiRequest)
    .mockResolvedValueOnce(page(Array.from({ length: 100 }, (_, index) => ({ id: `a${index}` })), 130))
    .mockResolvedValueOnce(page(Array.from({ length: 30 }, (_, index) => ({ id: `b${index}` })), 130));

  expect(await listAllReportRows('session', period, 'detail')).toHaveLength(130);

  const offsets = jest.mocked(apiRequest).mock.calls.map(([path]) => new URLSearchParams(String(path).split('?')[1]).get('offset'));
  expect(offsets).toEqual(['0', '100']);
});
