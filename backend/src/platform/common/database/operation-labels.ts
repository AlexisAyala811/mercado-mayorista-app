import type { DataSource } from 'typeorm';

type CostEntry = { operationId: string; operationType: string };
type Label = { id: string; operationDate: string; counterpartyName: string | null };

/**
 * Spec 036 (RQ-36-05): who a freight or stowage cost belongs to, answered with
 * one query for the whole page. A purchase cost names its settlement and a sale
 * cost its sale; both stay inside the business.
 */
export async function describeOperations<T extends CostEntry>(dataSource: DataSource, businessId: string, entries: T[]) {
  const ids = (type: string) => entries.filter((entry) => entry.operationType === type).map((entry) => entry.operationId);
  const labels = entries.length
    ? await dataSource.query<Label[]>(
        `SELECT ps.id, r.received_on::text AS "operationDate", p.name AS "counterpartyName"
           FROM purchase_settlements ps
           JOIN receptions r ON r.id = ps.reception_id AND r.business_id = ps.business_id
           LEFT JOIN providers p ON p.id = r.provider_id AND p.business_id = ps.business_id
          WHERE ps.business_id = $1 AND ps.id = ANY($2::uuid[])
         UNION ALL
         SELECT s.id, (s.created_at AT TIME ZONE 'America/Lima')::date::text, b.name
           FROM sales s LEFT JOIN buyers b ON b.id = s.buyer_id AND b.business_id = s.business_id
          WHERE s.business_id = $1 AND s.id = ANY($3::uuid[])`,
        [businessId, ids('purchase'), ids('sale')],
      )
    : [];
  const byId = new Map(labels.map((label) => [label.id, label]));
  return entries.map((entry) => ({
    ...entry,
    operationDate: byId.get(entry.operationId)?.operationDate ?? null,
    counterpartyName: byId.get(entry.operationId)?.counterpartyName ?? null,
  }));
}
