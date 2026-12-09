import type { DataSource } from 'typeorm';

// Spec 037: what must be true of the money of a business whatever order its
// operations arrived in. Each query returns the records that break one rule.
const rules: Record<string, string> = {
  'el saldo de la cuenta es la suma de sus cuotas': `
    SELECT a.id FROM accounts a LEFT JOIN account_installments i ON i.account_id = a.id
    WHERE a.business_id = ANY($1) GROUP BY a.id HAVING a.balance_cents <> COALESCE(SUM(i.balance_cents), 0)`,
  'el saldo es el importe inicial menos abonos netos y devoluciones': `
    SELECT a.id FROM accounts a WHERE a.business_id = ANY($1) AND a.state <> 'voided'
    AND a.balance_cents <> a.initial_amount_cents
      - COALESCE((SELECT SUM(CASE WHEN p.is_reversal THEN -p.amount_cents ELSE p.amount_cents END) FROM account_payments p WHERE p.account_id = a.id), 0)
      - COALESCE((SELECT SUM(r.account_credit_cents) FROM sale_returns r WHERE a.source_type = 'sale' AND r.sale_id = a.source_id), 0)`,
  'el estado de la cuenta corresponde a su saldo': `
    SELECT id FROM accounts WHERE business_id = ANY($1)
    AND ((state = 'open' AND balance_cents = 0) OR (state IN ('paid', 'voided') AND balance_cents <> 0))`,
  'cada abono está repartido por completo': `
    SELECT p.id FROM account_payments p LEFT JOIN account_payment_allocations l ON l.payment_id = p.id
    WHERE p.business_id = ANY($1) GROUP BY p.id HAVING p.amount_cents <> COALESCE(SUM(l.amount_cents), 0)`,
  'cada abono o reverso tiene un solo movimiento de caja, en su sentido': `
    SELECT p.id FROM account_payments p JOIN accounts a ON a.id = p.account_id
    LEFT JOIN cash_movements m ON m.business_id = p.business_id AND m.source_type = 'account-payment' AND m.source_id = p.id
    WHERE p.business_id = ANY($1) GROUP BY p.id, a.kind
    HAVING COUNT(m.id) <> 1 OR MIN(m.amount_cents) <> p.amount_cents
      OR MIN(m.direction::text) <> CASE WHEN (a.kind = 'payable') <> p.is_reversal THEN 'out' ELSE 'in' END`,
  'una venta tiene exactamente su cuenta o su cobro al contado': `
    SELECT s.id FROM sales s WHERE s.business_id = ANY($1) AND (
      (SELECT COUNT(*) FROM accounts a WHERE a.business_id = s.business_id AND a.source_type = 'sale' AND a.source_id = s.id)
        <> (s.payment_mode::text = 'credit')::int
      OR (SELECT COUNT(*) FROM cash_movements m WHERE m.business_id = s.business_id AND m.source_id = s.id AND m.category = 'sale-collection' AND m.amount_cents = s.total_amount_cents)
        <> (s.payment_mode::text = 'cash' AND s.total_amount_cents > 0)::int
      OR (SELECT COUNT(*) FROM cash_movements m WHERE m.business_id = s.business_id AND m.source_id = s.id AND m.category = 'sale-void')
        <> (s.payment_mode::text = 'cash' AND s.total_amount_cents > 0 AND s.state::text = 'voided')::int)`,
  'una compra tiene exactamente su cuenta o su pago al contado': `
    SELECT s.id FROM purchase_settlements s WHERE s.business_id = ANY($1) AND (
      (SELECT COUNT(*) FROM accounts a WHERE a.business_id = s.business_id AND a.source_type = 'purchase-settlement' AND a.source_id = s.id)
        <> (s.payment_mode::text = 'credit')::int
      OR (SELECT COUNT(*) FROM cash_movements m WHERE m.business_id = s.business_id AND m.source_id = s.id AND m.category = 'purchase-payment' AND m.amount_cents = s.liquid_amount_cents)
        <> (s.payment_mode::text = 'cash' AND s.liquid_amount_cents > 0)::int
      OR (SELECT COUNT(*) FROM cash_movements m WHERE m.business_id = s.business_id AND m.source_id = s.id AND m.category = 'purchase-void')
        <> (s.payment_mode::text = 'cash' AND s.liquid_amount_cents > 0 AND s.state::text = 'voided')::int)`,
  'cada devolución de dinero tiene su salida de caja': `
    SELECT r.id FROM sale_returns r WHERE r.business_id = ANY($1)
    AND (SELECT COALESCE(SUM(m.amount_cents), 0) FROM cash_movements m WHERE m.business_id = r.business_id AND m.source_type = 'sale-return' AND m.source_id = r.id) <> r.cash_refund_cents`,
  'las devoluciones no superan lo vendido': `
    SELECT l.id FROM sale_lines l JOIN sales s ON s.id = l.sale_id JOIN sale_return_lines r ON r.sale_line_id = l.id
    WHERE s.business_id = ANY($1) GROUP BY l.id
    HAVING SUM(r.returned_sacks) > l.sacks OR SUM(r.returned_weight_kg) > l.weight_kg OR SUM(r.authorized_gross_cents) > l.subtotal_cents`,
  'una liquidación de flete suma sus registros y sale una vez de caja': `
    SELECT s.id FROM freight_settlements s WHERE s.business_id = ANY($1) AND (
      s.total_amount_cents <> (SELECT COALESCE(SUM(e.amount_cents), 0) FROM freight_entries e WHERE e.settlement_id = s.id AND e.state = 'settled')
      OR (SELECT COUNT(*) FROM cash_movements m WHERE m.business_id = s.business_id AND m.source_id = s.id AND m.amount_cents = s.total_amount_cents) <> 1)`,
  'una liquidación de estiba suma sus registros y sale una vez de caja': `
    SELECT s.id FROM stowage_settlements s WHERE s.business_id = ANY($1) AND (
      s.total_amount_cents <> (SELECT COALESCE(SUM(e.amount_cents), 0) FROM stowage_entries e WHERE e.settlement_id = s.id AND e.state = 'settled')
      OR (SELECT COUNT(*) FROM cash_movements m WHERE m.business_id = s.business_id AND m.source_id = s.id AND m.amount_cents = s.total_amount_cents) <> 1)`,
  'ningún movimiento de caja queda sin su origen en el mismo negocio': `
    SELECT m.id FROM cash_movements m WHERE m.business_id = ANY($1) AND NOT EXISTS (
      SELECT 1 FROM account_payments x WHERE m.source_type = 'account-payment' AND x.id = m.source_id AND x.business_id = m.business_id
      UNION ALL SELECT 1 FROM sales x WHERE m.source_type = 'sale' AND x.id = m.source_id AND x.business_id = m.business_id
      UNION ALL SELECT 1 FROM sale_returns x WHERE m.source_type = 'sale-return' AND x.id = m.source_id AND x.business_id = m.business_id
      UNION ALL SELECT 1 FROM purchase_settlements x WHERE m.source_type = 'purchase-settlement' AND x.id = m.source_id AND x.business_id = m.business_id
      UNION ALL SELECT 1 FROM freight_settlements x WHERE m.source_type = 'freight-settlement' AND x.id = m.source_id AND x.business_id = m.business_id
      UNION ALL SELECT 1 FROM stowage_settlements x WHERE m.source_type = 'stowage-settlement' AND x.id = m.source_id AND x.business_id = m.business_id)`,
  'la recepción está liquidada si y solo si tiene su compra vigente': `
    SELECT r.id FROM receptions r WHERE r.business_id = ANY($1)
    AND (r.state::text = 'settled') <> EXISTS (SELECT 1 FROM purchase_settlements s WHERE s.reception_id = r.id AND s.state::text = 'confirmed')`,
  'los lotes de una compra cuadran con sus sacos vigentes': `
    SELECT s.id FROM purchase_settlements s WHERE s.business_id = ANY($1)
    AND EXISTS (SELECT 1 FROM purchase_settlement_lots l WHERE l.settlement_id = s.id)
    AND ((SELECT SUM(l.sacks) FROM purchase_settlement_lots l WHERE l.settlement_id = s.id)
           <> (SELECT COUNT(*) FROM reception_sacks k WHERE k.reception_id = s.reception_id AND k.voided_at IS NULL)
      OR (SELECT SUM(l.net_weight_kg) FROM purchase_settlement_lots l WHERE l.settlement_id = s.id)
           <> (SELECT SUM(k.net_weight_kg) FROM reception_sacks k WHERE k.reception_id = s.reception_id AND k.voided_at IS NULL))`,
};

export async function ledgerViolations(
  source: DataSource,
  businessIds: string[],
) {
  const broken: string[] = [];
  for (const [rule, sql] of Object.entries(rules)) {
    const rows = await source.query<{ id: string }[]>(sql, [businessIds]);
    if (rows.length)
      broken.push(`${rule}: ${rows.map((row) => row.id).join(', ')}`);
  }
  return broken;
}
