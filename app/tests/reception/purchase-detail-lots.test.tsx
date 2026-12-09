import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { PurchaseHistoryScreen } from '@/features/reception/screens/purchase-history-screen';
import { getPurchaseSettlement, getReception, getSacks } from '@/services/api/reception-api';
import { listPurchaseHistory, purchaseHistorySummary } from '@/services/api/history-api';
import type { PurchaseSettlement, Reception } from '@/domain/reception/reception';
import { AccountPaymentDialog } from '@/features/history/account-payment-dialog';
import { downloadReceipt, shareReceiptFile } from '@/services/receipts/receipt-sharing';

const mockEnqueue = jest.fn();
jest.mock('@/features/sync/sync-queue-provider', () => ({ useSyncQueue: () => ({ enqueue: mockEnqueue, sendQueued: jest.fn() }) }));
jest.mock('@/features/auth/session/session-provider', () => ({ useSession: () => ({ session: { accessToken: 'test-token', user: { role: 'wholesaler' } } }) }));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock('@/services/api/reception-api', () => ({ getPurchaseSettlement: jest.fn(), getReception: jest.fn(), getSacks: jest.fn() }));
jest.mock('@/services/receipts/receipt-sharing', () => ({ downloadReceipt: jest.fn(async (kind: string) => ({ filename: `${kind}.pdf`, uri: `file://${kind}.pdf` })), releaseReceiptUri: jest.fn(), shareReceipt: jest.fn(), shareReceiptFile: jest.fn() }));
jest.mock('@/features/receipts/components/receipt-preview', () => ({ ReceiptPreview: (props: object) => jest.requireActual('react').createElement('test-preview', props) }));
jest.mock('@/features/history/account-payment-dialog', () => ({ AccountPaymentDialog: () => null }));
jest.mock('@/services/api/history-api', () => ({ listPurchaseHistory: jest.fn(), purchaseHistorySummary: jest.fn() }));
jest.mock('@/domain/reception/reception', () => ({ ...jest.requireActual('@/domain/reception/reception'), createOperationId: () => 'detail-operation' }));
jest.mock('@/ui/components', () => {
  const react = jest.requireActual('react'); const control = (props: object) => react.createElement('test-control', props);
  return { AppButton: control, AppCard: control, AppScreen: control, ConfirmationDialog: control, EmptyState: control, FeedbackState: control, FormField: control, LoadingState: control, MetricTile: control, ScreenHeader: control };
});

const reception: Reception = { id: 'reception-id', providerId: 'p', providerPhone: null, vehicleId: null, driverName: 'Conductor', receivedOn: '2026-11-05', state: 'settled', version: 6, expectedVarieties: [] };
const settlement: PurchaseSettlement = {
  id: 'purchase-id', grossAmountCents: '31250', freightAmountCents: '1500', advancesCents: '1000', discountsCents: '250', liquidAmountCents: '30000',
  paymentMode: 'credit', state: 'confirmed', version: 2, freightChargedTo: 'wholesaler',
  lots: [
    { letter: 'A', name: null, varietyName: 'Amarilla', qualityName: null, sacks: 1, netWeightKg: '45.000', priceBasis: 'kilogram', unitPriceCents: '250', amountCents: '11250' },
    { letter: 'B', name: 'Selecta', varietyName: 'Canchán', qualityName: '1ra', sacks: 2, netWeightKg: '100.000', priceBasis: 'sack', unitPriceCents: '10000', amountCents: '20000' },
  ],
};
beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  jest.clearAllMocks();
  jest.mocked(listPurchaseHistory).mockResolvedValue({ items: [{ receptionId: reception.id, receivedOn: reception.receivedOn, receptionState: reception.state, providerId: reception.providerId, providerName: null, settlementId: 'purchase-id', varieties: ['Amarilla', 'Canchán'], sacks: 3, netWeightKg: '145.000', totalCents: '30000', paidCents: '0', balanceCents: '30000', paymentState: 'debt' }], total: 1, limit: 20, offset: 0 });
  jest.mocked(purchaseHistorySummary).mockResolvedValue({ balanceCents: '30000', counts: { all: 1, debt: 1, paid: 0, unsettled: 0, voided: 0 }, paidCents: '0', totalCents: '30000' });
  jest.mocked(getReception).mockResolvedValue(reception);
  jest.mocked(getSacks).mockResolvedValue([{ id: 'sack-id', sequence: 1, varietyId: 'v', grossWeightKg: '51.400', tareKg: '1.000', netWeightKg: '50.400' }]);
  jest.mocked(getPurchaseSettlement).mockResolvedValue(settlement);
});
const host = (root: ReactTestRenderer, predicate: (props: Record<string, unknown>) => boolean) => root.root.findAll((node) => typeof node.type === 'string' && predicate(node.props));
const texts = (root: ReactTestRenderer) => host(root, (props) => typeof props.children === 'string').map((node) => node.props.children as string);

// Spec 031 (CL-31-24): ✎ now opens Anote compra, so the detail is reached
// from «Ver detalle» (no settlement) or from the trash can (settled).
async function openDetail(label = 'Anular compra de') {
  let root!: ReactTestRenderer;
  await act(async () => { root = create(<PurchaseHistoryScreen />); });
  await act(async () => { root.root.findAll((node) => typeof node.props.accessibilityLabel === 'string' && node.props.accessibilityLabel.startsWith(label) && typeof node.props.onPress === 'function')[0]!.props.onPress(); await Promise.resolve(); });
  return root;
}

it('shows each lot of the settlement and who assumed the freight in the purchase detail', async () => {
  const root = await openDetail();
  expect(texts(root)).toEqual(expect.arrayContaining(['Lote A · Amarilla · Calidad no informada', 'Lote B · Selecta · Canchán · 1ra']));
  expect(host(root, (props) => props.accessibilityLabel === 'Importe del lote B: S/ 200')).toHaveLength(1);
  expect(host(root, (props) => String(props.accessibilityLabel ?? '').startsWith('Flete a cargo del Mayorista: '))).toHaveLength(1);
  expect(host(root, (props) => props.accessibilityLabel === 'Adelantos y descuentos: S/ 12.50')).toHaveLength(1);
  expect(host(root, (props) => props.title === 'Liquidación')).toHaveLength(1);
  await act(async () => root.unmount());
});

it('rounds sack weights on screen and captures corrections in whole kilograms', async () => {
  jest.mocked(getReception).mockResolvedValue({ ...reception, state: 'weighing' });
  // A reception still being weighed has no settlement: its card shows «Ver detalle».
  jest.mocked(listPurchaseHistory).mockResolvedValue({ items: [{ receptionId: reception.id, receivedOn: reception.receivedOn, receptionState: 'weighing', providerId: reception.providerId, providerName: null, settlementId: null, varieties: ['Amarilla'], sacks: 1, netWeightKg: '50.400', totalCents: null, paidCents: '0', balanceCents: '0', paymentState: null }], total: 1, limit: 20, offset: 0 } as never);
  jest.mocked(getPurchaseSettlement).mockRejectedValue(new Error('sin liquidación'));
  const root = await openDetail('Ver detalle de');
  expect(host(root, (props) => Array.isArray(props.children) && (props.children as unknown[]).join('').includes('50 kg netos'))).not.toHaveLength(0);
  await act(async () => { host(root, (props) => props.label === 'Corregir')[0]!.props.onPress(); });
  const field = (label: string) => host(root, (props) => props.label === label)[0]!;
  expect(field('Peso bruto (kg)').props).toMatchObject({ value: '51', keyboardType: 'number-pad' });
  await act(async () => { field('Motivo').props.onChangeText('Peso mal leído'); field('Peso bruto (kg)').props.onChangeText('52,5'); });
  await act(async () => { field('Revisar corrección').props.onPress(); });
  await act(async () => { host(root, (props) => props.visible === true && typeof props.onConfirm === 'function')[0]?.props.onConfirm(); await Promise.resolve(); });
  expect(mockEnqueue).not.toHaveBeenCalled();
  await act(async () => root.unmount());
});

// Spec 011, CL-ST30: the buttons of a settled purchase in «Ver compras».
describe('buttons of the purchase card (CL-ST30)', () => {
  const byLabel = (root: ReactTestRenderer, label: string) => root.root.findAll((node) => typeof node.props.accessibilityLabel === 'string' && node.props.accessibilityLabel.startsWith(label) && typeof node.props.onPress === 'function')[0]!;
  it('previews the ticket of the settlement, shares it from there and opens the void form straight from the trash can', async () => {
    const root = await openList();
    await act(async () => { byLabel(root, 'Ver ticket de').props.onPress(); await Promise.resolve(); await Promise.resolve(); });
    // Spec 031 (RQ-31-09): the preview first, with a readable file name.
    expect(downloadReceipt).toHaveBeenCalledWith('purchases', 'purchase-id', 'test-token', expect.any(String));
    const preview = root.root.findAll((node) => (node.type as unknown) === 'test-preview')[0]!;
    expect(preview.props.uri).toBe('file://purchases.pdf');
    await act(async () => { preview.props.onShare(); await Promise.resolve(); });
    expect(shareReceiptFile).toHaveBeenCalledWith('file://purchases.pdf');
    await act(async () => { root.root.findAll((node) => (node.type as unknown) === 'test-preview')[0]!.props.onClose(); });
    await act(async () => { byLabel(root, 'Anular compra de').props.onPress(); await Promise.resolve(); await Promise.resolve(); });
    expect(root.root.findAll((node) => node.props.title === 'Motivo de anulación')).not.toHaveLength(0);
    await act(async () => root.unmount());
  });

  // Spec 031 (CL-31-15): Ver compras has no «Abonar»; payments go to Deudas.
  it('has no «Abonar» nor its dialog on this screen', async () => {
    const root = await openList();
    expect(root.root.findAll((node) => typeof node.props.accessibilityLabel === 'string' && node.props.accessibilityLabel.startsWith('Abonar a'))).toHaveLength(0);
    expect(root.root.findAllByType(AccountPaymentDialog)).toHaveLength(0);
    await act(async () => root.unmount());
  });
});

async function openList() {
  let root!: ReactTestRenderer;
  await act(async () => { root = create(<PurchaseHistoryScreen />); });
  return root;
}
