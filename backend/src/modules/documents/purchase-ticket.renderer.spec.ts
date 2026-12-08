import { groupedMoney, renderPurchaseTicketPdf, type PurchaseTicket } from './purchase-ticket.renderer.js';

// Spec 031 (CL-31-22): the purchase ticket in the style of Anote.
const ticket: PurchaseTicket = {
  businessName: 'Mercado Central',
  date: '2026-12-07',
  identifier: 'purchase-id',
  liquid: { label: 'Líquido a pagar', value: 'S/ 1,565' },
  lots: [
    {
      amount: 'S/ 1,580',
      price: 'S/ 5 por kg',
      sacks: [
        { number: '01', weightKg: '105' },
        { number: '02', weightKg: '108' },
        { number: '03', weightKg: '103' },
      ],
      subtotalLabel: 'Subtotal lote A · 3 sacos · 316 kg',
      title: 'A · Canchán · Primera',
    },
  ],
  number: 'PURCHASE',
  operationId: 'operation-id',
  payment: 'Contado',
  providerName: 'Proveedor Uno',
  sacksSummary: '3 · 316 kg',
  title: 'Ticket de compra',
  totals: [
    { label: 'Importe bruto', value: 'S/ 1,580' },
    { deduction: true, label: 'Flete', value: 'S/ 15' },
  ],
  voided: false,
};

describe('purchase ticket renderer', () => {
  it('groups thousands without changing the exact amount', () => {
    expect(groupedMoney('158000')).toBe('S/ 1,580');
    expect(groupedMoney('123456789')).toBe('S/ 1,234,567.89');
    expect(groupedMoney('14875')).toBe('S/ 148.75');
    expect(groupedMoney('-2000000')).toBe('-S/ 20,000');
    expect(groupedMoney('0')).toBe('S/ 0');
  });

  it('creates a one-page PDF for a usual purchase', async () => {
    const pdf = await renderPurchaseTicketPdf(ticket);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pdf.toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(1);
  });

  it('continues a lot with many sacks on the next pages', async () => {
    const sacks = Array.from({ length: 150 }, (_, index) => ({
      number: String(index + 1).padStart(2, '0'),
      weightKg: '100',
    }));
    const pdf = await renderPurchaseTicketPdf({
      ...ticket,
      lots: [{ ...ticket.lots[0]!, sacks }],
      providerName: 'Un proveedor con un nombre tan largo que no cabe en su celda',
      title: 'Ticket de compra anulada',
      voided: true,
    });
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pdf.toString('latin1').match(/\/Type \/Page\b/g)!.length).toBeGreaterThan(1);
  });
});
