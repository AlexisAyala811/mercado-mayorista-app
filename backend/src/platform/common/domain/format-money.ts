// Formats amounts and decimals for documents and exports. Amounts work on
// BigInt so they never go through floating point (project rule 3). Receipts
// and report exports share them, so they live in the common kernel.

// Spec 031 (CL-31-11): exact numbers on the documents, a whole amount
// without «.00»; real cents are kept («S/ 148.75»).
export function formatMoney(cents: string) {
  const value = BigInt(cents);
  const sign = value < 0n ? '-' : '';
  const absolute = value < 0n ? -value : value;
  const fraction = absolute % 100n;
  return `${sign}S/ ${absolute / 100n}${fraction ? `.${fraction.toString().padStart(2, '0')}` : ''}`;
}

// Spec 031 (CL-31-11): a decimal as text without trailing zeros of filler:
// «316.000» → «316», «98.500» → «98.5». The stored value does not change.
export function exactDecimal(value: string) {
  return value.includes('.') ? value.replace(/\.?0+$/, '') : value;
}
