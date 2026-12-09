import { centsToInput, saleEditDraft, spreadSackWeights, type EditableSale } from '@/domain/sales/sale-edit';

// Spec 031 (CL-31-24): «Editar» opens Anote venta with the saved sale.
describe('sale edit draft', () => {
  it('writes cents as the money fields take them', () => {
    expect(centsToInput('500')).toBe('5');
    expect(centsToInput('410')).toBe('4.10');
    expect(centsToInput('5')).toBe('0.05');
    expect(centsToInput(null)).toBe('0');
  });

  it('spreads the total of a line over its sacks without changing it', () => {
    expect(spreadSackWeights(3, '316.000')).toEqual({ exact: true, weights: ['106', '105', '105'] });
    expect(spreadSackWeights(2, '100')).toEqual({ exact: true, weights: ['50', '50'] });
    expect(spreadSackWeights(2, '100.500')).toEqual({ exact: false, weights: ['50', '50'] });
  });

  it('loads buyer, lots, freight, discount and installments of the sale', () => {
    const sale: EditableSale = {
      buyerId: 'buyer', buyerName: 'Miguel', createdAt: '2026-11-30T15:00:00Z', destinationDepartment: 'Lima',
      discountsCents: '1000', driverName: 'Juan', freightAmountCents: '1500', freightBasis: 'sack', freightIncludedInTotal: false,
      freightRateCents: '500', grossAmountCents: '158000', id: 'sale', paymentMode: 'credit', state: 'confirmed',
      totalAmountCents: '157000', vehicleId: 'vehicle', version: 0,
    };
    const draft = saleEditDraft(
      sale,
      [{ priceBasis: 'kilogram', qualityId: 'q', qualityName: 'Primera', sacks: 3, unitPriceCents: '500', varietyId: 'v', weightKg: '316.000' }],
      [{ dueOn: '2026-12-30', initialAmountCents: '157000' }],
    );
    expect(draft).toMatchObject({
      buyerId: 'buyer', buyerName: 'Miguel', destination: 'Lima', discounts: '10', driver: 'Juan',
      freightBasis: 'sack', freightIncluded: false, freightRate: '5', paymentMode: 'credit', spreadWeights: true, vehicleId: 'vehicle',
    });
    expect(draft.installments).toMatchObject([{ amount: '1570', dueOn: '2026-12-30' }]);
    expect(draft.lines).toHaveLength(1);
    expect(draft.lines[0]).toMatchObject({ qualityName: 'Primera', sacks: '3', unitPrice: '5', varietyId: 'v', weightKg: '316', weights: ['106', '105', '105'] });
  });
});
