import { createOperationId, type PurchaseSettlement, type Reception, type ReceptionSack, type SettlementLotView } from '@/domain/reception/reception';
import { emptyLotDraft, lotKey, type LotDraft } from '@/domain/reception/purchase-preview';
import { centsToInput } from '@/domain/sales/sale-edit';

// Spec 031 (CL-31-24): «Editar» opens Anote compra with the saved purchase.
// Its sacks stay on the tablet while they change; saving sends one request
// that voids the purchase and registers the corrected one.

export type EditablePurchaseSettlement = Omit<PurchaseSettlement, 'lots'> & {
  freightBasis?: 'kilogram' | 'sack' | null;
  freightRateCents?: string | null;
  lots?: (SettlementLotView & { qualityId?: string | null; varietyId?: string | null })[];
  priceBasis?: 'kilogram' | 'sack' | null;
  receptionId?: string;
  unitPriceCents?: string | null;
};

type InstallmentDraft = { amount: string; dueOn: string; id: string };

export type PurchaseEditDraft = {
  lots: { qualityId: string | null; varietyId: string }[];
  sacks: ReceptionSack[];
  settlement: {
    advances: string;
    discounts: string;
    freightBasis: 'none' | 'kilogram' | 'sack';
    freightChargedTo: 'provider' | 'wholesaler';
    freightRate: string;
    installments: InstallmentDraft[];
    lots: Record<string, LotDraft>;
    paymentMode: 'cash' | 'credit';
  };
};

export function purchaseEditDraft(
  settlement: EditablePurchaseSettlement,
  sacks: readonly ReceptionSack[],
  installments: readonly { dueOn: string; initialAmountCents: string }[] = [],
): PurchaseEditDraft {
  const active = sacks.filter((sack) => !sack.voidedAt).sort((a, b) => a.sequence - b.sequence);
  const groups = new Map<string, { qualityId: string | null; varietyId: string }>();
  for (const sack of active) groups.set(lotKey(sack.varietyId, sack.qualityId ?? null), { qualityId: sack.qualityId ?? null, varietyId: sack.varietyId });
  const lots: Record<string, LotDraft> = {};
  const stored = settlement.lots ?? [];
  for (const [key, group] of groups) {
    // A purchase settled before lots has one price for every sack.
    const lot = stored.find((item) => item.varietyId === group.varietyId && (item.qualityId ?? null) === group.qualityId)
      ?? stored.find((item) => item.varietyId === group.varietyId && !item.qualityId)
      ?? (stored.length === 1 && !stored[0]!.varietyId ? stored[0] : undefined);
    lots[key] = lot ? { name: lot.name ?? '', priceBasis: lot.priceBasis, unitPrice: centsToInput(lot.unitPriceCents) } : { ...emptyLotDraft };
  }
  return {
    lots: [...groups.values()],
    sacks: active,
    settlement: {
      advances: centsToInput(settlement.advancesCents),
      discounts: centsToInput(settlement.discountsCents),
      freightBasis: settlement.freightBasis ?? 'none',
      freightChargedTo: settlement.freightChargedTo ?? 'provider',
      freightRate: settlement.freightBasis ? centsToInput(settlement.freightRateCents) : '',
      installments: settlement.paymentMode === 'credit'
        ? installments.map((item) => ({ amount: centsToInput(item.initialAmountCents), dueOn: item.dueOn, id: createOperationId() }))
        : [],
      lots,
      paymentMode: settlement.paymentMode,
    },
  };
}

// A sack typed or changed while correcting: kept on the tablet only.
export function localEditSack(
  sacks: readonly ReceptionSack[],
  input: Partial<ReceptionSack> & { grossWeightKg: string; tareKg?: string; varietyId: string },
  replacedId: string | null,
): ReceptionSack[] {
  const original = sacks.find((sack) => sack.id === replacedId);
  const gross = Number(input.grossWeightKg);
  const tare = Number(input.tareKg ?? 0);
  const sack: ReceptionSack = {
    ...input,
    grossWeightKg: gross.toFixed(3),
    id: original?.id ?? `edit:${createOperationId()}`,
    netWeightKg: (gross - tare).toFixed(3),
    sequence: original?.sequence ?? Math.max(0, ...sacks.map((item) => item.sequence)) + 1,
    tareKg: tare.toFixed(3),
    varietyId: input.varietyId,
  };
  return original ? sacks.map((item) => (item.id === original.id ? sack : item)) : [...sacks, sack];
}

// Removing a sack while correcting renumbers the rest, as the new purchase
// registers them again from 1.
export function removeEditSacks(sacks: readonly ReceptionSack[], ids: readonly string[]) {
  return sacks.filter((sack) => !ids.includes(sack.id)).map((sack, index) => ({ ...sack, sequence: index + 1 }));
}

export function purchaseReplaceBody(input: {
  closeOperationId: string;
  original: { reception: Reception; settlement: { version: number } };
  reason: string;
  reception: { clientOperationId: string; driverName?: string; expectedVarietyIds: string[]; providerId: string; providerPhone?: string; receivedOn: string; vehicleId?: string };
  sacks: readonly ReceptionSack[];
  settlement: Record<string, unknown> & { clientOperationId: string };
  voidOperationId: string;
}) {
  return {
    closeOperationId: input.closeOperationId,
    expectedPurchaseVersion: input.original.settlement.version,
    expectedReceptionVersion: input.original.reception.version,
    reason: input.reason.trim(),
    reception: input.reception,
    sacks: [...input.sacks].sort((a, b) => a.sequence - b.sequence).map((sack) => ({
      clientOperationId: createOperationId(),
      grossWeightKg: sack.grossWeightKg,
      originId: sack.originId ?? null,
      qualityId: sack.qualityId ?? null,
      tareKg: sack.tareKg,
      varietyId: sack.varietyId,
    })),
    settlement: input.settlement,
    voidOperationId: input.voidOperationId,
  };
}
