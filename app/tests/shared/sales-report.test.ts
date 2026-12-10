import { collectionFigures, kilosPerSack, saleClientItem, type SaleRow } from '@/domain/shared/sales-report';

// Spec 011, CL-ST33.
const row = (id: string, counterparty: string, date: string, amount: string, advances: string, balance: string, sacks = '10', weight = '500.000'): SaleRow => ({ advances, amount, balance, counterparty, counterpartyId: counterparty, date, id, sacks, weight });

it('collects what is sold minus the open balance and never goes above 100%', () => {
  expect(collectionFigures('194820', '26280')).toMatchObject({ collected: '168540', effective: '86.5', credit: '13.5' });
  expect(collectionFigures('285000', '170000')).toMatchObject({ collected: '115000', effective: '40.4', credit: '59.6' });
  expect(collectionFigures('1000', '5000')).toMatchObject({ collected: '0', effective: '0.0', credit: '100.0' });
  expect(collectionFigures('0', '0')).toMatchObject({ collected: '0', effective: '0.0', credit: '0.0', fraction: 0 });
});

it('averages the kilograms of a sack to one decimal', () => {
  expect(kilosPerSack('750.000', '15')).toBe('50.0');
  expect(kilosPerSack('2280.000', '45')).toBe('50.7');
  expect(kilosPerSack('10.000', '0')).toBeNull();
});

// Spec 036: the server filters and orders; this writes the figures of each sale.
it('writes the figures of a sale', () => {
  expect(saleClientItem(row('1', 'Comercial Los Andes', '2026-11-10', '396500', '396500', '0', '60', '3050.000'))).toMatchObject({ client: 'Comercial Los Andes', collected: 'S/ 3,965', balance: 'S/ 0', sacks: '60 sacos', state: 'collected', stateLabel: 'Cobrado' });
  // Collected is the total minus the open balance, even when no advance was given.
  expect(saleClientItem(row('2', 'Santa Anita Puesto 42', '2026-11-12 08:53:19', '385000', '0', '285000', '1'))).toMatchObject({ collected: 'S/ 1,000', balance: 'S/ 2,850', date: '12/11/2026', sacks: '1 saco', stateLabel: 'Crédito' });
});
