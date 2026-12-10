import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { SalesByClient } from '@/features/reports/screens/sales-by-client';
import { listClientSales } from '@/services/api/report-rows-api';

jest.mock('expo-symbols', () => ({ SymbolView: () => null }));
jest.mock('@/ui/components', () => ({ FormField: (props: object) => jest.requireActual('react').createElement('test-field', props) }));
jest.mock('@/services/api/report-rows-api', () => ({ listClientSales: jest.fn() }));

const sale = (id: string, counterparty: string, amount: string, balance: string) => ({ id, counterparty, counterpartyId: id, date: '2026-11-12 10:00:00', amount, balance, sacks: '42', weight: '2100.000', gross: amount, freight: '0', discounts: '0', advances: '0' });
const page = (items: ReturnType<typeof sale>[], total = items.length) => ({ items, total: String(total), summary: { all: '25', credit: '10', sacks: '147', amount: '1120500' } });
const selection = { operation: 'sale' as const, from: '2026-11-01', to: '2026-11-30' };

beforeEach(() => {
  jest.useFakeTimers();
  jest.mocked(listClientSales).mockReset();
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => jest.useRealTimers());

const settle = async () => { await act(async () => { await jest.advanceTimersByTimeAsync(400); }); };
const texts = (root: ReactTestRenderer) => root.root.findAll((node) => typeof node.type === 'string' && typeof node.props.children === 'string').map((node) => node.props.children as string);
const press = async (root: ReactTestRenderer, match: (node: { props: Record<string, unknown> }) => boolean) => { await act(async () => { (root.root.findAll((node) => typeof node.props.onPress === 'function' && match(node))[0]!.props.onPress as () => void)(); }); await settle(); };

// Spec 011, CL-ST33 and spec 036, RQ-36-09.
it('asks the server for each filter, search and next page, and shows its counts and totals', async () => {
  jest.mocked(listClientSales).mockResolvedValue(page([sale('a', 'Restaurantes del Centro', '339000', '339000')], 25));
  let root!: ReactTestRenderer;
  await act(async () => { root = create(<SalesByClient selection={selection} token="t" />); });
  await settle();
  expect(listClientSales).toHaveBeenLastCalledWith('t', selection, { state: 'all', search: '', offset: 0 });
  expect(texts(root)).toEqual(expect.arrayContaining(['Restaurantes del Centro', 'Período consultado · 25 operaciones', '147', 'S/ 11,205', 'Ver más ventas (1 de 25)']));
  expect(root.root.findAll((node) => node.props.accessibilityLabel === 'Cobrados: 15')).not.toHaveLength(0);

  await press(root, (node) => node.props.accessibilityRole === 'button' && node.props.accessibilityLabel === undefined);
  expect(listClientSales).toHaveBeenLastCalledWith('t', selection, { state: 'all', search: '', offset: 1 });

  await press(root, (node) => node.props.accessibilityRole === 'radio' && String(node.props.accessibilityLabel).startsWith('Crédito'));
  expect(listClientSales).toHaveBeenLastCalledWith('t', selection, { state: 'credit', search: '', offset: 0 });

  await act(async () => { root.root.findAll((node) => node.props.label === 'Buscar cliente')[0]!.props.onChangeText('rest'); });
  await settle();
  expect(listClientSales).toHaveBeenLastCalledWith('t', selection, { state: 'credit', search: 'rest', offset: 0 });

  await press(root, (node) => String(node.props.accessibilityLabel).startsWith('Ver venta de Restaurantes'));
  expect(texts(root)).toEqual(expect.arrayContaining(['S/ 3,390', 'Crédito']));
  await act(async () => root.unmount());
});

it('says so when there are no sales and offers to retry after an error', async () => {
  jest.mocked(listClientSales).mockRejectedValueOnce(new Error('red')).mockResolvedValue({ items: [], total: '0', summary: { all: '0', credit: '0', sacks: '0', amount: '0' } });
  let root!: ReactTestRenderer;
  await act(async () => { root = create(<SalesByClient selection={selection} token="t" />); });
  await settle();
  expect(texts(root)).toContain('No se pudieron cargar las ventas.');
  await press(root, (node) => node.props.accessibilityRole === 'button');
  expect(texts(root)).toContain('Sin ventas en el período.');
  await act(async () => root.unmount());
});
