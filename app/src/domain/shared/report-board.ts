import { formatMoney } from '@/domain/reception/reception';
import { formatKilograms } from '@/domain/reception/whole-kilograms';

// Spec 011 (RQ-ST07, CL-ST18): the figures of the Stitch reports board, from
// the rows of /reports/rows, with integers (cents and grams) only.

function grams(weightKg: string) {
  const [whole, fraction = ''] = weightKg.split('.');
  return BigInt(whole || '0') * 1000n + BigInt((fraction + '000').slice(0, 3));
}

const percent = (part: bigint, whole: bigint) => (whole > 0n ? `${(Number((part * 1000n) / whole) / 10).toFixed(1)}%` : '0.0%');

export type BoardVariety = { id: string; name: string; sacks: string; weight: string; subtotal: string | null };
// A provider or buyer summed by the server (spec 036).
export type BoardParty = { id: string; name: string; operations: string; sacks: string; weight: string; balance: string };

// Share of each variety by kilograms, for the distribution legend.
export function varietyShares(rows: readonly BoardVariety[]) {
  const total = rows.reduce((sum, row) => sum + grams(row.weight), 0n);
  return {
    total: formatKilograms(`${total / 1000n}.${(total % 1000n).toString().padStart(3, '0')}`),
    items: rows.map((row) => ({ id: row.id, name: row.name, weight: formatKilograms(row.weight), share: percent(grams(row.weight), total), fraction: total > 0n ? Number((grams(row.weight) * 1000n) / total) / 1000 : 0 })),
  };
}

// One line of the consolidated table: average price per kilogram rounded half
// up to the cent, from the subtotal; null subtotal means not settled yet.
export function varietyTableRow(row: BoardVariety) {
  const weight = grams(row.weight);
  const average = row.subtotal !== null && weight > 0n ? formatMoney(((BigInt(row.subtotal) * 1000n * 2n + weight) / (weight * 2n)).toString()) : '—';
  return { id: row.id, name: row.name, sacks: row.sacks, weight: formatKilograms(row.weight), average, total: row.subtotal === null ? 'Sin liquidar' : formatMoney(row.subtotal) };
}

// Main providers or buyers of the period, already summed and ordered by
// kilograms by the server: this only writes their figures.
export function partyRanking(rows: readonly BoardParty[]) {
  return rows.map((row, index) => {
    const weight = grams(row.weight);
    const balance = BigInt(row.balance || '0');
    const operations = Number(row.operations);
    return {
      position: index + 1,
      id: row.id,
      name: row.name,
      detail: `${operations} ${operations === 1 ? 'operación' : 'operaciones'} · ${row.sacks} ${row.sacks === '1' ? 'saco' : 'sacos'}`,
      weight: formatKilograms(`${weight / 1000n}.${(weight % 1000n).toString().padStart(3, '0')}`),
      state: balance > 0n ? `Pendiente ${formatMoney(balance.toString())}` : 'Liquidado',
      pending: balance > 0n,
    };
  });
}
