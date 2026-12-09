import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { Reception } from '@/domain/reception/reception';
import { PurchaseFlowScreen } from '@/features/reception/screens/purchase-flow-screen';
import { getPurchaseSettlement, getReception, getSacks, loadReceptionCatalogs } from '@/services/api/reception-api';
import { findAccountBySource, getAccount } from '@/services/api/operations-api';

// Spec 031 (CL-31-24): ✎ opens the saved purchase in Anote compra; its sacks
// change on the tablet and saving sends one replacement with a reason.
jest.mock('react-native', () => {
  const descriptors = Object.getOwnPropertyDescriptors(jest.requireActual('react-native'));
  delete descriptors.useWindowDimensions;
  return Object.defineProperties({ useWindowDimensions: jest.fn(() => ({ width: 1280, height: 800, scale: 1, fontScale: 1 })) }, descriptors);
});

const mockEnqueue = jest.fn(); const mockSendQueued = jest.fn(); const mockReplace = jest.fn();
const mockInvalidate = jest.fn(); const mockRouter = { replace: mockReplace, back: jest.fn(), canGoBack: () => false }; const mockNavigation = { dispatch: jest.fn() }; const mockOperations: never[] = [];
let mockIdIndex = 0;
const mockSession = { accessToken: 'test-token', expiresAt: '2099-01-01T00:00:00Z', user: { businessId: 'business', userId: 'user', username: 'Mayorista de prueba', role: 'wholesaler', expiresAt: '2099-01-01T00:00:00Z' } };
jest.mock('@/features/sync/sync-queue-provider', () => ({ useSyncQueue: () => ({ enqueue: mockEnqueue, sendQueued: mockSendQueued, operations: mockOperations, isLoadingQueue: false, queueError: null }) }));
jest.mock('@/features/auth/session/session-provider', () => ({ useSession: () => ({ session: mockSession, invalidateSession: mockInvalidate, isOfflineSession: false }) }));
jest.mock('expo-router', () => ({ useRouter: () => mockRouter, useNavigation: () => mockNavigation }));
jest.mock('expo-router/react-navigation', () => ({ usePreventRemove: jest.fn() }));
jest.mock('@/navigation/use-browser-traversal-guard', () => ({ useBrowserTraversalGuard: jest.fn() }));
jest.mock('@/services/api/reception-api', () => ({ getReception: jest.fn(), getSacks: jest.fn(), getPurchaseSettlement: jest.fn(), loadReceptionCatalogs: jest.fn() }));
jest.mock('@/services/api/operations-api', () => ({ findAccountBySource: jest.fn(), getAccount: jest.fn() }));
jest.mock('@/domain/reception/reception', () => ({ ...jest.requireActual('@/domain/reception/reception'), createOperationId: () => `00000000-0000-4000-8000-${String(++mockIdIndex).padStart(12, '0')}` }));
function mockScreen(screenKind: string) {
  return (props: object) => jest.requireActual('react').createElement('test-control', { ...props, screenKind });
}
jest.mock('@/features/reception/screens/purchase-sheet', () => ({ PurchaseSheet: mockScreen('sheet') }));
jest.mock('@/features/sales/components/lot-dialog', () => ({ LotDialog: mockScreen('lot') }));
jest.mock('@/services/api/catalog-api', () => ({ createCatalogItem: jest.fn() }));
jest.mock('@/features/reception/screens/reception-details-screen', () => ({ ReceptionDetailsScreen: mockScreen('details') }));
jest.mock('@/features/reception/screens/weighing-screen', () => ({ WeighingScreen: mockScreen('weighing') }));
jest.mock('@/features/reception/screens/settlement-screen', () => ({ SettlementScreen: mockScreen('settlement') }));
jest.mock('@/features/reception/screens/purchase-confirmation-screen', () => ({ PurchaseConfirmationScreen: mockScreen('confirmation') }));
jest.mock('@/features/catalog/screens/catalog-workspace', () => ({ OperationReferenceEditor: mockScreen('reference-editor') }));
jest.mock('@/features/catalog/components/characteristic-fields', () => ({ CharacteristicFields: mockScreen('characteristics') }));
jest.mock('@/features/catalog/components/operation-reference-actions', () => ({ OperationReferenceActions: mockScreen('reference-actions') }));
jest.mock('@/ui/components', () => {
  const react = jest.requireActual('react'); const control = (props: object) => react.createElement('test-control', props);
  return { AppScreen: control, ChoiceDialog: control, ConfirmationDialog: control, FeedbackState: control, FormField: control, LoadingState: control };
});

const reception: Reception = { id: 'reception-id', providerId: 'provider-id', providerPhone: null, vehicleId: null, driverName: 'Juan', receivedOn: '2026-11-30', state: 'settled', version: 4, expectedVarieties: [{ id: 'variety-id', name: 'Papa' }] };
const sacks = [
  { id: 'sack-1', sequence: 1, varietyId: 'variety-id', qualityId: null, originId: null, grossWeightKg: '105.000', tareKg: '0.000', netWeightKg: '105.000' },
  { id: 'sack-2', sequence: 2, varietyId: 'variety-id', qualityId: null, originId: null, grossWeightKg: '108.000', tareKg: '0.000', netWeightKg: '108.000' },
];
const settlement = { id: 'settlement-id', advancesCents: '0', discountsCents: '0', freightAmountCents: '0', freightBasis: null, freightRateCents: null, grossAmountCents: '53250', liquidAmountCents: '53250', paymentMode: 'cash' as const, state: 'confirmed' as const, version: 1, lots: [{ amountCents: '53250', letter: 'A', name: null, netWeightKg: '213.000', priceBasis: 'kilogram' as const, qualityId: null, qualityName: null, sacks: 2, unitPriceCents: '250', varietyId: 'variety-id', varietyName: 'Papa' }] };

beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  jest.clearAllMocks(); mockIdIndex = 0;
  mockEnqueue.mockResolvedValue({ status: 'pending' });
  mockSendQueued.mockResolvedValue({ centralReference: 'new-settlement', status: 'confirmed' });
  jest.mocked(loadReceptionCatalogs).mockResolvedValue({ providers: [{ id: 'provider-id', name: 'Miguel', phone: null }], vehicles: [], varieties: [{ id: 'variety-id', name: 'Papa' }] });
  jest.mocked(getReception).mockResolvedValue(reception);
  jest.mocked(getSacks).mockResolvedValue(sacks);
  jest.mocked(getPurchaseSettlement).mockResolvedValue(settlement);
  jest.mocked(findAccountBySource).mockResolvedValue({ account: null });
  jest.mocked(getAccount).mockResolvedValue({ installments: [] } as never);
});

const sheet = (root: ReactTestRenderer) => root.root.findAll((node) => node.props.screenKind === 'sheet')[0]!;
const dialog = (root: ReactTestRenderer, title: string) => root.root.findAll((node) => node.props.title === title)[0]!;

async function openEdit() {
  let root!: ReactTestRenderer;
  await act(async () => { root = create(<PurchaseFlowScreen editReceptionId="reception-id" />); });
  await act(async () => { await Promise.resolve(); });
  return root;
}

it('opens the saved purchase in Anote with its data, sacks and price', async () => {
  const root = await openEdit();
  const props = sheet(root).props;
  expect(props.modePhrase).toBe('Corriges la compra de Miguel · 30/11/2026');
  expect(props.details).toMatchObject({ date: '2026-11-30', driverName: 'Juan', providerName: 'Miguel' });
  expect(props.detailsLocked).toBe(false);
  expect(props.onClear).toBeUndefined();
  expect(props.sacks.map((sack: { sequence: number; netDisplay: string }) => [sack.sequence, sack.netDisplay])).toEqual([[1, '105'], [2, '108']]);
  expect(Object.values(props.values.lots)).toEqual([{ name: '', priceBasis: 'kilogram', unitPrice: '2.50' }]);
  await act(async () => { root.unmount(); });
});

it('changes the sacks on the tablet and sends one replacement with a reason', async () => {
  const root = await openEdit();
  await act(async () => { sheet(root).props.onGrossChange('90'); });
  await act(async () => { sheet(root).props.onSaveSack(); await Promise.resolve(); });
  await act(async () => { sheet(root).props.onVoidSack('sack-1'); });
  await act(async () => { dialog(root, '¿Quitar el saco?').props.onConfirm(); await Promise.resolve(); });
  expect(sheet(root).props.sacks.map((sack: { sequence: number; netDisplay: string }) => [sack.sequence, sack.netDisplay])).toEqual([[1, '108'], [2, '90']]);
  expect(mockEnqueue).not.toHaveBeenCalled();
  await act(async () => { sheet(root).props.onSave(); });
  expect(dialog(root, '¿Guardar la corrección?').props.confirmDisabled).toBe(true);
  const reason = root.root.findAll((node) => node.props.label === 'Motivo de la corrección')[0]!;
  await act(async () => { reason.props.onChangeText('Se pesó mal un saco'); });
  await act(async () => { dialog(root, '¿Guardar la corrección?').props.onConfirm(); await Promise.resolve(); });
  expect(mockEnqueue).toHaveBeenCalledTimes(1);
  const [operation] = mockEnqueue.mock.calls[0]!;
  expect(operation).toMatchObject({
    method: 'POST', path: '/purchases/settlement-id/replace', type: 'purchase.replace',
    body: {
      expectedPurchaseVersion: 1, expectedReceptionVersion: 4, reason: 'Se pesó mal un saco',
      reception: { driverName: 'Juan', expectedVarietyIds: ['variety-id'], providerId: 'provider-id', receivedOn: '2026-11-30' },
      sacks: [expect.objectContaining({ grossWeightKg: '108.000', varietyId: 'variety-id' }), expect.objectContaining({ grossWeightKg: '90.000', tareKg: '0.000' })],
      settlement: { advancesCents: 0, discountsCents: 0, installments: [], paymentMode: 'cash', lots: [expect.objectContaining({ priceBasis: 'kilogram', unitPriceCents: 250, varietyId: 'variety-id' })] },
    },
  });
  expect(operation.id).toBe(operation.body.settlement.clientOperationId);
  expect(new Set([operation.body.voidOperationId, operation.body.closeOperationId, operation.body.reception.clientOperationId, operation.id]).size).toBe(4);
  expect(root.root.findAll((node) => String(node.type) === 'test-control' && node.props.title === 'Compra corregida')).toHaveLength(1);
  await act(async () => { root.unmount(); });
});

it('does not open a voided purchase', async () => {
  jest.mocked(getPurchaseSettlement).mockResolvedValue({ ...settlement, state: 'voided' });
  const root = await openEdit();
  expect(dialog(root, 'No se pudo abrir la compra').props.message).toBe('Esta compra está anulada; ya no se puede editar.');
  await act(async () => { root.unmount(); });
});
