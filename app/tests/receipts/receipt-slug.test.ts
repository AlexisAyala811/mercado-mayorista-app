jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
jest.mock('expo-file-system', () => ({ File: jest.fn(), Paths: {} }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));

import { receiptSlug } from '@/services/receipts/receipt-sharing';

// Spec 031 (RQ-31-09): the ticket file carries a name people can read.
it('turns the party and date into a readable file name', () => {
  expect(receiptSlug('Miguel 30/11/2026')).toBe('miguel-30-11-2026');
  expect(receiptSlug('Comunidad Ñahuinpuquio · 01/12/2026')).toBe('comunidad-nahuinpuquio-01-12-2026');
  expect(receiptSlug('  ')).toBe('');
});
