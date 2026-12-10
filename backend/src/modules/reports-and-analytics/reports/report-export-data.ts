import type { DataSource } from 'typeorm';
import { operationOverview, type OperationOverviewQuery } from './operation-overview.js';
import { readReportRows, type ReportPageRequest } from './report-page.js';

export type ReportKind = 'summary' | 'detail' | 'counterparty' | 'variety';
// The rows of Reportes: 'daily' and 'party' are only read by the app, never exported.
export type ReportRowsKind = ReportKind | 'daily' | 'party' | 'client-list';
export type ClientListState = 'all' | 'collected' | 'credit';
export interface ClientListRequest extends ReportPageRequest { search?: string; state?: ClientListState }
// What «Ventas por cliente» shows besides the page: counts per state and the sums of what matches (spec 036).
export interface ClientListSummary { all: string; credit: string; sacks: string; amount: string }
export interface OperationReportRow {
  id: string; date: string; counterpartyId: string; counterparty: string;
  gross: string; freight: string; discounts: string; advances: string;
  amount: string; balance: string; sacks: string; weight: string;
}
export interface DailyReportRow {
  id: string; date: string; operations: string; sacks: string; weight: string; amount: string;
}
// One provider or buyer with the sum of its operations of the period (spec 036).
export interface PartyReportRow {
  id: string; name: string; operations: string; sacks: string; weight: string; balance: string;
}
export interface VarietyReportRow {
  id: string; name: string; operations: string; sacks: string; weight: string; subtotal: string | null;
}

export async function loadReportExport(source: DataSource, businessId: string, period: OperationOverviewQuery, kind: ReportRowsKind, page?: ClientListRequest) {
  return source.transaction('REPEATABLE READ', async (manager) => {
    await manager.query('SET TRANSACTION READ ONLY');
    const overview = await operationOverview(manager, businessId, period);
    const purchase = period.operation === 'purchase';
    const parameters = [businessId, period.from, period.to];
    const selected = purchase ? `
      SELECT p.*, r.provider_id AS counterparty_id FROM purchase_settlements p
      JOIN receptions r ON r.id=p.reception_id AND r.business_id=p.business_id
      WHERE p.business_id=$1 AND p.state='confirmed'` : `
      SELECT p.*, p.buyer_id AS counterparty_id FROM sales p WHERE p.business_id=$1 AND p.state='confirmed'`;
    const periodSql = ` AND p.created_at >= ($2::date::timestamp AT TIME ZONE 'America/Lima')
      AND p.created_at < (($3::date + INTERVAL '1 day') AT TIME ZONE 'America/Lima')`;
    let rows: OperationReportRow[] = [];
    let varieties: VarietyReportRow[] = [];
    let days: DailyReportRow[] = [];
    let parties: PartyReportRow[] = [];
    let summary: ClientListSummary | null = null;
    let total = '0';
    const quantities = purchase
      ? `SELECT o.id, COUNT(s.id)::text AS sacks, COALESCE(SUM(s.net_weight_kg),0)::text AS weight
         FROM selected o LEFT JOIN reception_sacks s ON s.reception_id=o.reception_id AND s.business_id=$1 AND s.voided_at IS NULL GROUP BY o.id`
      : `SELECT o.id, COALESCE(SUM(l.sacks),0)::text AS sacks, COALESCE(SUM(l.weight_kg),0)::text AS weight
         FROM selected o LEFT JOIN sale_lines l ON l.sale_id=o.id GROUP BY o.id`;
    if (kind === 'daily') {
      const result = await readReportRows<DailyReportRow>(manager, `
        WITH selected AS (${selected}${periodSql}), quantities AS (${quantities}), days AS (
          SELECT to_char(o.created_at AT TIME ZONE 'America/Lima','YYYY-MM-DD') AS day, o.${purchase ? 'liquid_amount_cents' : 'total_amount_cents'} AS amount,
            q.sacks::numeric AS sacks, q.weight::numeric AS weight
          FROM selected o JOIN quantities q ON q.id=o.id
        ) SELECT day AS id, day AS date, COUNT(*)::text AS operations, SUM(sacks)::text AS sacks,
          SUM(weight)::text AS weight, SUM(amount)::text AS amount
        FROM days GROUP BY day`, parameters, 'date, id', page);
      days = result.items; total = result.total;
    }
    // What is still owed on each operation of the period.
    const balancesSql = `
          SELECT a.source_id, SUM(a.balance_cents)::text AS amount FROM accounts a JOIN selected o ON o.id=a.source_id
          WHERE a.business_id=$1 AND a.state='open' AND a.kind='${purchase ? 'payable' : 'receivable'}'
            AND a.source_type='${purchase ? 'purchase-settlement' : 'sale'}' GROUP BY a.source_id`;
    if (kind === 'party') {
      // One row per provider or buyer, summed here so the app does not download every operation.
      const result = await readReportRows<PartyReportRow>(manager, `
        WITH selected AS (${selected}${periodSql}), quantities AS (${quantities}), balances AS (${balancesSql})
        SELECT o.counterparty_id AS id, c.name, COUNT(*)::text AS operations,
          SUM(q.sacks::numeric)::text AS sacks, SUM(q.weight::numeric)::text AS weight,
          SUM(COALESCE(b.amount::numeric, 0))::text AS balance
        FROM selected o JOIN ${purchase ? 'providers' : 'buyers'} c ON c.id=o.counterparty_id AND c.business_id=$1
        JOIN quantities q ON q.id=o.id LEFT JOIN balances b ON b.source_id=o.id
        GROUP BY o.counterparty_id, c.name`, parameters, 'weight::numeric DESC, name, id', page);
      parties = result.items; total = result.total;
    }
    if (kind === 'client-list' && page) {
      // Filtered, ordered, paged and summed here, so the app never needs every operation.
      const result = await manager.query<{ items: OperationReportRow[]; total: string; summary: ClientListSummary }[]>(`
        WITH selected AS (${selected}${periodSql}), quantities AS (${quantities}), balances AS (${balancesSql}
        ), every AS (
          SELECT o.id, to_char(o.created_at AT TIME ZONE 'America/Lima','YYYY-MM-DD HH24:MI:SS') AS date,
            o.counterparty_id AS "counterpartyId", c.name AS counterparty,
            o.${purchase ? 'liquid_amount_cents' : 'total_amount_cents'}::text AS amount,
            COALESCE(b.amount,'0') AS balance, q.sacks, q.weight
          FROM selected o JOIN ${purchase ? 'providers' : 'buyers'} c ON c.id=o.counterparty_id AND c.business_id=$1
          JOIN quantities q ON q.id=o.id LEFT JOIN balances b ON b.source_id=o.id
        ), matched AS (
          SELECT * FROM every
          WHERE ($4 = 'all' OR ($4 = 'credit') = (balance::numeric > 0))
            AND ($5 = '' OR strpos(lower(counterparty), lower($5)) > 0)
        )
        SELECT (SELECT COUNT(*)::text FROM matched) AS total,
          COALESCE((SELECT jsonb_agg(paged ORDER BY date DESC, counterparty, id)
            FROM (SELECT * FROM matched ORDER BY date DESC, counterparty, id LIMIT $6 OFFSET $7) paged), '[]'::jsonb) AS items,
          jsonb_build_object(
            'all', (SELECT COUNT(*)::text FROM every),
            'credit', (SELECT COUNT(*) FILTER (WHERE balance::numeric > 0)::text FROM every),
            'sacks', (SELECT COALESCE(SUM(sacks::numeric),0)::text FROM matched),
            'amount', (SELECT COALESCE(SUM(amount::numeric),0)::text FROM matched)
          ) AS summary
      `, [...parameters, page.state ?? 'all', (page.search ?? '').trim(), page.limit, page.offset]);
      if (!result[0]) throw new Error('No se pudo consultar la lista por cliente.');
      rows = result[0].items; total = result[0].total; summary = result[0].summary;
    }
    if (kind === 'detail' || kind === 'counterparty') {
      const result = await readReportRows<OperationReportRow>(manager, `
        WITH selected AS (${selected}${periodSql}), quantities AS (${quantities}), balances AS (${balancesSql}
        ) SELECT o.id, to_char(o.created_at AT TIME ZONE 'America/Lima','YYYY-MM-DD HH24:MI:SS') AS date,
          o.counterparty_id AS "counterpartyId", c.name AS counterparty,
          o.gross_amount_cents::text AS gross, o.freight_amount_cents::text AS freight,
          o.discounts_cents::text AS discounts, ${purchase ? 'o.advances_cents::text' : "'0'::text"} AS advances,
          o.${purchase ? 'liquid_amount_cents' : 'total_amount_cents'}::text AS amount,
          COALESCE(b.amount,'0') AS balance, q.sacks, q.weight
        FROM selected o JOIN ${purchase ? 'providers' : 'buyers'} c ON c.id=o.counterparty_id AND c.business_id=$1
        JOIN quantities q ON q.id=o.id LEFT JOIN balances b ON b.source_id=o.id
        ORDER BY date, o.id`, parameters, 'date, id', page);
      rows = result.items; total = result.total;
    }
    if (kind === 'variety') {
      // Spec 028: a settled purchase prices each variety in its settlement lots;
      // only a settlement without lots (older single price) falls back to its
      // sacks, whose amount by variety is unknown.
      const lines = purchase
        ? `SELECT o.id AS operation_id, pl.variety_id, pl.sacks, pl.net_weight_kg AS weight, pl.amount_cents AS subtotal
           FROM selected o JOIN purchase_settlement_lots pl ON pl.settlement_id=o.id AND pl.business_id=$1
           UNION ALL
           SELECT o.id AS operation_id, s.variety_id, 1 AS sacks, s.net_weight_kg AS weight, NULL::bigint AS subtotal
           FROM selected o JOIN reception_sacks s ON s.reception_id=o.reception_id AND s.business_id=$1 AND s.voided_at IS NULL
           WHERE NOT EXISTS (SELECT 1 FROM purchase_settlement_lots x WHERE x.settlement_id=o.id AND x.business_id=$1)`
        : `SELECT o.id AS operation_id, l.variety_id, l.sacks, l.weight_kg AS weight, l.subtotal_cents AS subtotal
           FROM selected o JOIN sale_lines l ON l.sale_id=o.id`;
      const result = await readReportRows<VarietyReportRow>(manager, `
        WITH selected AS (${selected}${periodSql}), lines AS (${lines})
        SELECT v.id, v.name, COUNT(DISTINCT l.operation_id)::text AS operations,
          SUM(l.sacks)::text AS sacks, SUM(l.weight)::text AS weight, SUM(l.subtotal)::text AS subtotal
        FROM lines l JOIN potato_varieties v ON v.id=l.variety_id AND v.business_id=$1
        GROUP BY v.id,v.name ORDER BY v.name,v.id`, parameters, 'name, id', page);
      varieties = result.items; total = result.total;
    }
    return { overview, rows, varieties, days, parties, summary, total };
  });
}

export type ReportExportData = Awaited<ReturnType<typeof loadReportExport>>;
