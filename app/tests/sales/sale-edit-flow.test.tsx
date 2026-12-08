import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";

import type { Sale } from "@/domain/sales/sale";
import { SaleFlowScreen } from "@/features/sales/screens/sale-flow-screen";
import { getSale, loadSaleCatalogs } from "@/services/api/sales-api";
import { findAccountBySource, getAccount } from "@/services/api/operations-api";
import { withChrome } from "../shared/with-chrome";

// Spec 031 (CL-31-24): ✎ opens the saved sale in Anote venta; saving sends
// one replacement that voids the original with a reason.
let mockDistinctIds = false;
let mockNextId = 0;
const mockPreventRemove = jest.fn();
const mockBack = jest.fn();
const mockDispatch = jest.fn();
const mockEnqueue = jest.fn();
const mockSendQueued = jest.fn();
const mockReplace = jest.fn();
const mockInvalidate = jest.fn();
jest.mock("expo-symbols", () => ({ SymbolView: () => null }));
jest.mock("@/features/sync/sync-queue-provider", () => ({
  useSyncQueue: () => ({ enqueue: mockEnqueue, sendQueued: mockSendQueued }),
}));
const mockSession = {
  accessToken: "test-token",
  expiresAt: "2099-01-01T00:00:00Z",
  user: {
    businessId: "11111111-1111-4111-8111-111111111111",
    userId: "22222222-2222-4222-8222-222222222222",
    username: "Mayorista de prueba",
    role: "wholesaler",
    expiresAt: "2099-01-01T00:00:00Z",
  },
};
jest.mock("@/features/auth/session/session-provider", () => ({
  useSession: () => ({
    session: mockSession,
    invalidateSession: mockInvalidate,
  }),
}));
jest.mock("expo-router", () => ({
  useNavigation: () => ({ dispatch: mockDispatch }),
  useRouter: () => ({
    replace: mockReplace,
    back: mockBack,
    canGoBack: () => true,
  }),
}));
jest.mock("expo-router/react-navigation", () => ({
  usePreventRemove: (...args: unknown[]) => mockPreventRemove(...args),
}));
jest.mock("@/navigation/use-browser-traversal-guard", () => ({
  useBrowserTraversalGuard: jest.fn(),
}));
jest.mock("@/services/api/sales-api", () => ({
  getSale: jest.fn(),
  loadSaleCatalogs: jest.fn(),
}));
jest.mock("@/services/api/operations-api", () => ({
  findAccountBySource: jest.fn(),
  getAccount: jest.fn(),
}));
jest.mock("@/services/api/catalog-api", () => ({
  createCatalogItem: jest.fn(),
  updateCatalogItem: jest.fn(),
}));
jest.mock("@/services/receipts/receipt-sharing", () => ({
  shareReceipt: jest.fn(async () => "file://sale.pdf"),
}));
jest.mock("@/domain/reception/reception", () => ({
  ...jest.requireActual("@/domain/reception/reception"),
  createOperationId: () =>
    mockDistinctIds ? `sale-operation-${++mockNextId}` : "sale-operation",
}));
function mockScreen(screenKind: string) {
  return (props: object) =>
    jest
      .requireActual("react")
      .createElement("test-control", { ...props, screenKind });
}
jest.mock("@/features/sales/screens/sale-sheet", () => ({
  SaleSheet: mockScreen("sheet"),
}));
jest.mock("@/features/sales/components/lot-dialog", () => ({
  LotDialog: mockScreen("lot"),
}));
jest.mock("@/features/catalog/screens/catalog-workspace", () => ({
  OperationReferenceEditor: mockScreen("reference-editor"),
}));
jest.mock("@/ui/components", () => {
  const react = jest.requireActual("react");
  const control = (props: object) => react.createElement("test-control", props);
  return {
    AppButton: control,
    AppCard: control,
    AppScreen: (props: { children?: React.ReactNode }) =>
      react.createElement("test-screen", props, props.children),
    ChoiceDialog: control,
    ConfirmationDialog: control,
    FeedbackState: control,
    FormField: control,
    LoadingState: control,
    MetricTile: control,
    ScreenHeader: control,
    SelectionField: control,
    StepProgress: control,
  };
});

beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  jest.clearAllMocks();
  mockDistinctIds = true;
  mockNextId = 0;
  mockEnqueue.mockResolvedValue({ status: 'pending' });
  mockSendQueued.mockResolvedValue({ centralReference: 'corrected-sale', status: 'confirmed' });
  jest.mocked(loadSaleCatalogs).mockResolvedValue({
    buyers: [{ creditLimitCents: null, destinationDepartment: 'Lima', id: 'buyer', name: 'Miguel', phone: '999' }],
    vehicles: [],
    varieties: [{ id: 'variety', name: 'Canchán' }],
  });
  const original = {
    buyerId: 'buyer', buyerName: 'Miguel', createdAt: '2026-11-30T15:00:00Z', destinationDepartment: 'Lima',
    discountsCents: '0', freightAmountCents: '0', freightBasis: null, freightIncludedInTotal: false, freightRateCents: null,
    grossAmountCents: '158000', id: 'original-sale', paymentMode: 'credit', state: 'confirmed', totalAmountCents: '158000', version: 3,
  } as Sale;
  jest.mocked(getSale).mockImplementation(async (_token, id) =>
    id === 'original-sale'
      ? { lines: [{ id: 'line', lotId: null, lotVersion: null, priceBasis: 'kilogram', sacks: 3, subtotalCents: '158000', unitPriceCents: '500', varietyId: 'variety', weightKg: '316.000' }], sale: original }
      : { lines: [], sale: { ...original, id, version: 0 } },
  );
  jest.mocked(findAccountBySource).mockResolvedValue({ account: { id: 'account' } } as never);
  jest.mocked(getAccount).mockResolvedValue({ installments: [{ balanceCents: '158000', dueOn: '2026-12-30', id: 'i', initialAmountCents: '158000', state: 'open' }] } as never);
});

const sheet = (root: ReactTestRenderer) => root.root.findAll((node) => node.props.screenKind === 'sheet')[0]!;
const review = (root: ReactTestRenderer) => root.root.findAll((node) => node.props.title === '¿Guardar la corrección?')[0]!;

async function openEdit() {
  let root!: ReactTestRenderer;
  await act(async () => {
    root = create(withChrome(<SaleFlowScreen editSaleId="original-sale" />));
  });
  await act(async () => { await Promise.resolve(); });
  return root;
}

it('opens the saved sale in Anote with its lot, sacks and installments', async () => {
  const root = await openEdit();
  const props = sheet(root).props;
  expect(props.buyerName).toBe('Miguel');
  expect(props.destination).toBe('Lima');
  expect(props.modePhrase).toBe('Corriges la venta de Miguel · 30/11/2026');
  expect(props.lines).toHaveLength(1);
  expect(props.lines[0]).toMatchObject({ sacks: '3', unitPrice: '5', varietyId: 'variety', weightKg: '316', weights: ['106', '105', '105'] });
  expect(props.paymentMode).toBe('credit');
  expect(props.installments).toMatchObject([{ amount: '1580', dueOn: '2026-12-30' }]);
  await act(async () => { root.unmount(); });
});

it('asks for a reason and sends one replacement of the original sale', async () => {
  const root = await openEdit();
  const lineId = sheet(root).props.lines[0].id;
  await act(async () => { sheet(root).props.onChangeLine(lineId, 'unitPrice', '6'); });
  await act(async () => { sheet(root).props.onSave(); });
  expect(review(root).props.confirmDisabled).toBe(true);
  const reasonField = root.root.findAll((node) => node.props.label === 'Motivo de la corrección')[0]!;
  await act(async () => { reasonField.props.onChangeText('Se corrigió el precio'); });
  expect(review(root).props.confirmDisabled).toBe(false);
  await act(async () => { review(root).props.onConfirm(); await Promise.resolve(); });
  expect(mockEnqueue).toHaveBeenCalledTimes(1);
  const [operation] = mockEnqueue.mock.calls[0]!;
  expect(operation).toMatchObject({
    method: 'POST',
    path: '/sales/original-sale/replace',
    type: 'sale.replace',
    body: {
      buyerId: 'buyer',
      expectedSaleVersion: 3,
      lines: [expect.objectContaining({ sacks: 3, unitPriceCents: 600, weightKg: '316' })],
      paymentMode: 'credit',
      reason: 'Se corrigió el precio',
    },
  });
  expect(operation.body.voidOperationId).not.toBe(operation.body.clientOperationId);
  expect(operation.id).toBe(operation.body.clientOperationId);
  await act(async () => { root.unmount(); });
});

it('does not open a voided sale', async () => {
  jest.mocked(getSale).mockResolvedValue({ lines: [], sale: { state: 'voided' } } as never);
  const root = await openEdit();
  expect(root.root.findAll((node) => node.props.title === 'No se pudo abrir la venta')[0]!.props.message).toBe('Esta venta está anulada; ya no se puede editar.');
  await act(async () => { root.unmount(); });
});
