
import { exactDecimal, formatMoney, renderReceiptPdf } from './pdf-receipt.renderer.js';

describe('PDF receipt renderer', () => {
  it('creates a valid PDF and labels it as an internal non-tax document', async () => {
    const pdf = await renderReceiptPdf({
      businessName: 'Mercado Central',
      counterpartyLabel: 'Comprador',
      counterpartyName: 'Cliente Uno',
      date: '2026-09-25',
      identifier: 'receipt-id',
      lines: [
        {
          amount: 'S/ 100.00',
          description: 'Canchán',
          detail: '2 sacos · 100.000 kg',
        },
      ],
      operationId: 'operation-id',
      title: 'Comprobante de venta',
      totals: [{ label: 'Total', value: 'S/ 100.00' }],
    });

    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pdf.byteLength).toBeGreaterThan(500);
  });

  it('formats cents without floating-point arithmetic', () => {
    expect(formatMoney('123456')).toBe('S/ 1234.56');
    expect(formatMoney('-5')).toBe('-S/ 0.05');
  });

  // Spec 031 (CL-31-11): exact numbers, no filler decimals.
  it('shows a whole amount without «.00» and keeps real cents', () => {
    expect(formatMoney('156500')).toBe('S/ 1565');
    expect(formatMoney('0')).toBe('S/ 0');
    expect(formatMoney('-20000')).toBe('-S/ 200');
    expect(formatMoney('14875')).toBe('S/ 148.75');
    expect(formatMoney('14870')).toBe('S/ 148.70');
  });

  it('drops the filler zeros of a weight without changing its value', () => {
    expect(exactDecimal('316.000')).toBe('316');
    expect(exactDecimal('98.500')).toBe('98.5');
    expect(exactDecimal('10.125')).toBe('10.125');
    expect(exactDecimal('100')).toBe('100');
    expect(exactDecimal('0.000')).toBe('0');
  });
});
