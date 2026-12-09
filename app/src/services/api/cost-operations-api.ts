import { formatMoney } from "@/domain/reception/reception";
import { formatSaleDate } from "@/domain/sales/sales-history";
import { formatCivilDate } from "@/domain/shared/date";
import { listPurchaseHistory } from "./history-api";
import { listConfirmedSales } from "./sales-api";

// Spec 036 (RQ-36-05): the operations a cost can be charged to, a page of
// purchases and one of sales at a time, newest first. Flete y estiba used to
// download every reception and sale and then ask for each settlement apart.
export const costOperationPageSize = 50;

export type CostOperation = { id: string; label: string; party: string; type: "purchase" | "sale" };

// A cost must say whose operation it belongs to (spec 034): date and amount
// alone repeat across operations.
export const describeCost = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(" · ");

/** The name of a pending cost, from what the server says of its operation. */
export function costParty(entry: { operationType: "purchase" | "sale"; operationDate?: string | null; counterpartyName?: string | null }) {
  const noun = entry.operationType === "purchase" ? "Compra" : "Venta";
  const date = entry.operationDate ? (entry.operationType === "purchase" ? entry.operationDate : formatCivilDate(entry.operationDate)) : null;
  return describeCost(date ? `${noun} ${date}` : noun, entry.counterpartyName);
}

export async function listCostOperations(token: string, page: number): Promise<{ items: CostOperation[]; more: boolean }> {
  const offset = page * costOperationPageSize;
  const [purchases, sales] = await Promise.all([
    listPurchaseHistory(token, { limit: costOperationPageSize, offset }),
    listConfirmedSales(token, costOperationPageSize, offset),
  ]);
  const settled = purchases.items.flatMap((item): CostOperation[] => {
    if (!item.settlementId || item.receptionState !== "settled") return [];
    const party = describeCost(`Compra ${item.receivedOn}`, item.providerName);
    return [{ id: item.settlementId, party, label: describeCost(party, item.totalCents ? formatMoney(item.totalCents) : null), type: "purchase" }];
  });
  const confirmed = sales.items.map((item): CostOperation => {
    const party = describeCost(`Venta ${formatSaleDate(item.createdAt)}`, item.buyerName);
    return { id: item.id, party, label: describeCost(party, formatMoney(item.totalAmountCents)), type: "sale" };
  });
  const next = offset + costOperationPageSize;
  return { items: [...settled, ...confirmed], more: next < purchases.total || next < sales.total };
}
