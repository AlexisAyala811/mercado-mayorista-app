import { createOperationId } from '@/domain/reception/reception';
import { withSlots, type Sale, type SaleLineDraft } from '@/domain/sales/sale';

type InstallmentDraft = { amount: string; dueOn: string; id: string };

// Spec 031 (CL-31-24): «Editar» opens Anote venta with the saved sale. The
// server keeps only the sacks and the total weight of each line, so the weight
// of each sack is spread from that total in whole kilograms.

export type EditableSale = Sale & {
  driverName?: string | null;
  freightBasis?: 'kilogram' | 'sack' | null;
  freightIncludedInTotal?: boolean;
  freightRateCents?: string | null;
  vehicleId?: string | null;
};

export type EditableSaleLine = {
  originId?: string | null;
  originName?: string | null;
  priceBasis: 'kilogram' | 'sack';
  qualityId?: string | null;
  qualityName?: string | null;
  sacks: number;
  unitPriceCents: string;
  varietyId: string;
  weightKg: string;
};

export type SaleEditDraft = {
  buyerId: string;
  buyerName: string;
  destination: string;
  discounts: string;
  driver: string;
  freightBasis: 'none' | 'kilogram' | 'sack';
  freightIncluded: boolean;
  freightRate: string;
  installments: InstallmentDraft[];
  lines: SaleLineDraft[];
  paymentMode: 'cash' | 'credit';
  spreadWeights: boolean;
  vehicleId: string;
};

// «500» → «5», «410» → «4.10»: the text the money fields take.
export function centsToInput(cents: string | number | null | undefined) {
  const value = BigInt(cents ?? 0);
  const whole = value / 100n;
  const fraction = value % 100n;
  return fraction ? `${whole}.${fraction.toString().padStart(2, '0')}` : whole.toString();
}

// N sacks that add up to the whole kilograms of the line.
export function spreadSackWeights(sacks: number, weightKg: string) {
  const [whole = '0', decimals = ''] = weightKg.trim().split('.');
  const exact = !/[1-9]/.test(decimals);
  const kilograms = BigInt(whole);
  const count = BigInt(Math.max(sacks, 0));
  if (!count) return { exact: kilograms === 0n && exact, weights: [] as string[] };
  const base = kilograms / count;
  const left = kilograms % count;
  const weights = Array.from({ length: sacks }, (_, index) => (base + (BigInt(index) < left ? 1n : 0n)).toString());
  return { exact: exact && base > 0n, weights: weights.map((weight) => (weight === '0' ? '1' : weight)) };
}

export function saleEditDraft(
  sale: EditableSale,
  lines: EditableSaleLine[],
  installments: { dueOn: string; initialAmountCents: string }[] = [],
): SaleEditDraft {
  let spreadWeights = false;
  const draftLines = lines.map((line) => {
    const spread = spreadSackWeights(line.sacks, line.weightKg);
    if (!spread.exact || line.sacks > 1) spreadWeights = true;
    return withSlots(
      {
        id: createOperationId(),
        originId: line.originId ?? null,
        originName: line.originName ?? null,
        priceBasis: line.priceBasis,
        qualityId: line.qualityId ?? null,
        qualityName: line.qualityName ?? null,
        sacks: '0',
        unitPrice: centsToInput(line.unitPriceCents),
        varietyId: line.varietyId,
        weightKg: '0',
      },
      spread.weights,
    );
  });
  return {
    buyerId: sale.buyerId,
    buyerName: sale.buyerName ?? '',
    destination: sale.destinationDepartment,
    discounts: centsToInput(sale.discountsCents),
    driver: sale.driverName ?? '',
    freightBasis: sale.freightBasis ?? 'none',
    freightIncluded: Boolean(sale.freightIncludedInTotal),
    freightRate: sale.freightBasis ? centsToInput(sale.freightRateCents) : '0',
    installments:
      sale.paymentMode === 'credit'
        ? installments.map((item) => ({ amount: centsToInput(item.initialAmountCents), dueOn: item.dueOn, id: createOperationId() }))
        : [],
    lines: draftLines,
    paymentMode: sale.paymentMode,
    spreadWeights,
    vehicleId: sale.vehicleId ?? '',
  };
}
