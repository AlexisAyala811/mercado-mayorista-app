import { localEditSack, purchaseEditDraft, purchaseReplaceBody, removeEditSacks, type EditablePurchaseSettlement } from '@/domain/reception/purchase-edit';
import { lotKey } from '@/domain/reception/purchase-preview';
import type { Reception, ReceptionSack } from '@/domain/reception/reception';

// Spec 031 (CL-31-24): the saved purchase becomes the draft of Anote compra.
const sacks: ReceptionSack[] = [
  { id: 's2', sequence: 2, varietyId: 'canchan', qualityId: 'segunda', grossWeightKg: '108.000', tareKg: '1.000', netWeightKg: '107.000' },
  { id: 's1', sequence: 1, varietyId: 'canchan', qualityId: 'primera', grossWeightKg: '105.000', tareKg: '0.000', netWeightKg: '105.000' },
  { id: 's0', sequence: 3, varietyId: 'canchan', qualityId: 'primera', grossWeightKg: '90.000', tareKg: '0.000', netWeightKg: '90.000', voidedAt: '2026-11-30T10:00:00Z' },
];
const settlement: EditablePurchaseSettlement = {
  advancesCents: '10000', discountsCents: '500', freightAmountCents: '1500', freightBasis: 'sack', freightChargedTo: 'provider', freightRateCents: '750',
  grossAmountCents: '0', id: 'settlement', liquidAmountCents: '0', paymentMode: 'credit', state: 'confirmed', version: 2,
  lots: [
    { amountCents: '0', letter: 'A', name: 'Buena', netWeightKg: '105.000', priceBasis: 'kilogram', qualityId: 'primera', qualityName: 'Primera', sacks: 1, unitPriceCents: '250', varietyId: 'canchan', varietyName: 'Canchán' },
    { amountCents: '0', letter: 'B', name: null, netWeightKg: '107.000', priceBasis: 'sack', qualityId: 'segunda', qualityName: 'Segunda', sacks: 1, unitPriceCents: '18000', varietyId: 'canchan', varietyName: 'Canchán' },
  ],
};

it('keeps the active sacks, the price of each lot, the deductions and the installments', () => {
  const draft = purchaseEditDraft(settlement, sacks, [{ dueOn: '2026-12-30', initialAmountCents: '45000' }]);
  expect(draft.sacks.map((sack) => sack.id)).toEqual(['s1', 's2']);
  expect(draft.lots).toEqual([{ qualityId: 'primera', varietyId: 'canchan' }, { qualityId: 'segunda', varietyId: 'canchan' }]);
  expect(draft.settlement.lots[lotKey('canchan', 'primera')]).toEqual({ name: 'Buena', priceBasis: 'kilogram', unitPrice: '2.50' });
  expect(draft.settlement.lots[lotKey('canchan', 'segunda')]).toEqual({ name: '', priceBasis: 'sack', unitPrice: '180' });
  expect(draft.settlement).toMatchObject({ advances: '100', discounts: '5', freightBasis: 'sack', freightRate: '7.50', paymentMode: 'credit', installments: [{ amount: '450', dueOn: '2026-12-30' }] });
});

it('gives a purchase settled before lots its single price on every lot', () => {
  const legacy = { ...settlement, freightBasis: null, lots: [{ ...settlement.lots![0]!, qualityId: null, varietyId: null }], paymentMode: 'cash' as const };
  const draft = purchaseEditDraft(legacy, sacks);
  expect(Object.values(draft.settlement.lots).map((lot) => lot.unitPrice)).toEqual(['2.50', '2.50']);
  expect(draft.settlement).toMatchObject({ freightBasis: 'none', freightRate: '', installments: [] });
});

it('adds, changes and removes sacks on the tablet only, numbering them again', () => {
  const added = localEditSack(sacks.slice(0, 2), { grossWeightKg: '100', tareKg: '2', varietyId: 'canchan' }, null);
  expect(added[2]).toMatchObject({ grossWeightKg: '100.000', netWeightKg: '98.000', sequence: 3, tareKg: '2.000' });
  const changed = localEditSack(added, { grossWeightKg: '110', varietyId: 'canchan' }, 's1');
  expect(changed.find((sack) => sack.id === 's1')).toMatchObject({ netWeightKg: '110.000', sequence: 1 });
  expect(removeEditSacks(changed, ['s1']).map((sack) => sack.sequence)).toEqual([1, 2]);
});

it('builds one replacement with the versions of the original and the sacks in order', () => {
  const reception = { version: 5 } as Reception;
  const body = purchaseReplaceBody({
    closeOperationId: 'close', original: { reception, settlement }, reason: '  Peso corregido ', voidOperationId: 'void',
    reception: { clientOperationId: 'reception', expectedVarietyIds: ['canchan'], providerId: 'provider', receivedOn: '2026-11-30' },
    sacks: sacks.slice(0, 2), settlement: { clientOperationId: 'settle' },
  });
  expect(body).toMatchObject({ closeOperationId: 'close', expectedPurchaseVersion: 2, expectedReceptionVersion: 5, reason: 'Peso corregido', voidOperationId: 'void' });
  expect(body.sacks.map((sack) => [sack.grossWeightKg, sack.tareKg, sack.qualityId])).toEqual([['105.000', '0.000', 'primera'], ['108.000', '1.000', 'segunda']]);
  expect(new Set(body.sacks.map((sack) => sack.clientOperationId)).size).toBe(2);
});
