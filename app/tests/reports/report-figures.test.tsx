import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Text } from 'react-native';

import { averagePricePerKilogram, dailyBars, varietyBars } from '@/domain/shared/report-figures';
import { ReportCharts } from '@/features/reports/screens/report-charts';
import { listAllReportRows, listTopParties } from '@/services/api/report-rows-api';
import { BarChart } from '@/ui/components/bar-chart';

jest.mock('@/services/api/report-rows-api', () => ({ listAllReportRows: jest.fn(), listTopParties: jest.fn() }));
beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // Spec 036: the ranking comes summed from the server.
  jest.mocked(listTopParties).mockResolvedValue([{ id: 'p1', name: 'Aurelio', operations: '1', sacks: '8', weight: '400.000', balance: '0' }]);
});
const texts = (root: ReactTestRenderer) => root.root.findAll((node) => node.type === Text).map((node) => [node.props.children].flat().join(''));

// Spec 011 (RQ-ST07, CL-ST05, CL-ST10).
it('computes the average price per kilogram with integers and rounds half up to the cent', () => {
  expect(averagePricePerKilogram('12345', '31.000')).toBe('S/ 3.98 / kg');
  expect(averagePricePerKilogram('100', '0.600')).toBe('S/ 1.67 / kg');
  expect(averagePricePerKilogram('100', '0.000')).toBeNull();
});

it('turns the daily and variety rows into bars with the exact value as text', () => {
  expect(dailyBars([{ amount: '42000', date: '2026-11-03', operations: '2', sacks: '8', weight: '400.000' }])).toEqual([{ display: 'S/ 420', key: '2026-11-03', label: '03/11', value: 42000 }]);
  expect(varietyBars([{ id: 'v', name: 'Canchán', sacks: '1', weight: '50.400' }])).toEqual([{ display: '50 kg · 1 saco', key: 'v', label: 'Canchán', value: 50400 }]);
});

it('draws each bar with its label and value for the screen reader, and says when there is nothing', async () => {
  let root!: ReactTestRenderer;
  await act(async () => { root = create(<BarChart title="Compras por día" items={[{ display: 'S/ 420', key: 'a', label: '03/11', value: 42000 }, { display: 'S/ 210', key: 'b', label: '04/11', value: 21000 }]} />); });
  expect(root.root.findAll((node) => node.props.accessibilityLabel === '03/11: S/ 420' && node.props.accessible)).not.toHaveLength(0);
  const widths = root.root.findAll((node) => typeof node.type === 'string' && Array.isArray(node.props.style) && node.props.style.some((item: { width?: string }) => item?.width)).map((node) => node.props.style.find((item: { width?: string }) => item?.width).width);
  expect(widths).toEqual(['100%', '50%']);
  await act(async () => { root.update(<BarChart title="Vacío" items={[]} empty="Sin operaciones en el período." />); });
  expect(texts(root)).toContain('Sin operaciones en el período.');
  await act(async () => root.unmount());
});

it('reads the daily and the variety reports of the consulted period and shows both charts', async () => {
  jest.mocked(listAllReportRows).mockImplementation(async (_token, _selection, report) => (report === 'daily'
    ? [{ amount: '42000', date: '2026-11-03', id: '2026-11-03', operations: '2', sacks: '8', weight: '400.000' }]
    : report === 'detail'
      ? [{ id: 'o1', date: '2026-11-03', counterpartyId: 'p1', counterparty: 'Aurelio', gross: '42000', freight: '0', discounts: '0', advances: '0', amount: '42000', balance: '0', sacks: '8', weight: '400.000' }]
      : [{ id: 'v', name: 'Canchán', operations: '2', sacks: '8', subtotal: '42000', weight: '400.000' }]) as never);
  let root!: ReactTestRenderer;
  await act(async () => { root = create(<ReportCharts token="t" selection={{ from: '2026-11-01', operation: 'purchase', to: '2026-11-09' }} />); });
  expect(listAllReportRows).toHaveBeenCalledWith('t', { from: '2026-11-01', operation: 'purchase', to: '2026-11-09' }, 'daily');
  // CL-ST18: the board of the Stitch reports. Spec 036: the ranking is summed by the server and purchases read no detail.
  expect(listTopParties).toHaveBeenCalledWith('t', { from: '2026-11-01', operation: 'purchase', to: '2026-11-09' });
  expect(listAllReportRows).not.toHaveBeenCalledWith(expect.anything(), expect.anything(), 'detail');
  expect(texts(root)).toEqual(expect.arrayContaining(['Evolución de compras', '420', '03/11', 'Distribución por variedad', '400 kg', '(100.0%)', 'Consolidado por variedad de papa', 'S/ 1.05', 'S/ 420', 'Principales proveedores', 'Aurelio', 'Liquidado']));
  await act(async () => root.unmount());
});

// Spec 011, CL-ST34: variety filter, day badge and figures window of the purchases board.
it('isolates a variety, writes the badge of a touched day and opens the figures of a variety', async () => {
  jest.mocked(listAllReportRows).mockImplementation(async (_token, _selection, report) => (report === 'daily'
    ? [{ amount: '42000', date: '2026-11-03', id: '2026-11-03', operations: '2', sacks: '8', weight: '400.000' }]
    : report === 'detail'
      ? [{ id: 'o1', date: '2026-11-03', counterpartyId: 'p1', counterparty: 'Aurelio', gross: '42000', freight: '0', discounts: '0', advances: '0', amount: '42000', balance: '0', sacks: '8', weight: '400.000' }]
      : [{ id: 'v', name: 'Canchán', operations: '2', sacks: '8', subtotal: '42000', weight: '400.000' }, { id: 'w', name: 'Yungay', operations: '1', sacks: '2', subtotal: '20000', weight: '100.000' }]) as never);
  let root!: ReactTestRenderer;
  await act(async () => { root = create(<ReportCharts token="t" selection={{ from: '2026-11-01', operation: 'purchase', to: '2026-11-09' }} />); });
  const press = async (label: string) => { await act(async () => { root.root.findAll((node) => node.props.accessibilityLabel === label && node.props.onPress)[0]!.props.onPress(); }); };
  expect(texts(root)).toContain('TOTAL GENERAL');
  await press('Variedad Yungay');
  expect(texts(root)).toContain('SUBTOTAL');
  expect(root.root.findAll((node) => node.props.testID === 'variety-row-v')).toHaveLength(0);
  await press('Ver todas las variedades');
  expect(texts(root)).toContain('TOTAL GENERAL');
  await press('Día 03/11: S/ 420');
  expect(texts(root)).toContain('03/11: 400 kg · S/ 420 · 8 sacos · 2 operaciones');
  await press('Detalle de Canchán');
  expect(texts(root)).toEqual(expect.arrayContaining(['Total de sacos', 'Total liquidado:']));
  await act(async () => root.unmount());
});
