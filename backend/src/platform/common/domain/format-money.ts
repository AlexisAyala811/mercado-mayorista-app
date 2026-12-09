// Formats an amount in cents as soles for documents and exports. It works on
// BigInt so no amount ever goes through floating point (project rule 3). Receipts
// and report exports share it, so it lives in the common kernel.
export function formatMoney(cents: string) {
  const value = BigInt(cents);
  const sign = value < 0n ? '-' : '';
  const absolute = value < 0n ? -value : value;
  return `${sign}S/ ${absolute / 100n}.${(absolute % 100n).toString().padStart(2, '0')}`;
}
