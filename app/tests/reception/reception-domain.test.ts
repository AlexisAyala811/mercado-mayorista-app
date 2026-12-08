import { centsToMoneyInput, createOperationId, formatMoney, moneyInputToCents, summarizeSacks } from '@/domain/reception/reception';

describe('reception presentation domain', () => {
  it('summarizes confirmed net weights without using gross weight', () => {
    const summary = summarizeSacks([
      { id: '1', sequence: 1, varietyId: 'v1', grossWeightKg: '50.000', tareKg: '1.000', netWeightKg: '49.000' },
      { id: '2', sequence: 2, varietyId: 'v1', grossWeightKg: '48.500', tareKg: '0.500', netWeightKg: '48.000' },
    ]);
    expect(summary).toEqual({ averageWeightDisplay: '48.5 kg', sackCountDisplay: '2', totalWeightDisplay: '97 kg' });
  });

  it('converts decimal money input to integer cents', () => {
    expect(moneyInputToCents('12.5')).toBe(1250);
    expect(moneyInputToCents('12,05')).toBe(1205);
    expect(moneyInputToCents('12.555')).toBeNull();
    expect(formatMoney('1205')).toBe('S/ 12.05');
  });

  it('creates UUID-shaped idempotency keys', () => {
    expect(createOperationId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('preserves every cent of large confirmed amounts and negative cash balances', () => {
    expect(formatMoney('9007199254740993')).toBe('S/ 90,071,992,547,409.93');
    expect(formatMoney('-9007199254740993')).toBe('S/ -90,071,992,547,409.93');
    expect(formatMoney(-1)).toBe('S/ -0.01');
    expect(() => formatMoney(Number.MAX_SAFE_INTEGER + 1)).toThrow();
  });

  // Spec 031 (CL-31-11): exact numbers, a whole amount without «.00».
  it('shows a whole amount without «.00» and keeps real cents', () => {
    expect(formatMoney('156500')).toBe('S/ 1,565');
    expect(formatMoney(0)).toBe('S/ 0');
    expect(formatMoney('-20000')).toBe('S/ -200');
    expect(formatMoney('14875')).toBe('S/ 148.75');
    expect(formatMoney('14870')).toBe('S/ 148.70');
  });

  it('writes a proposed amount for a money field exactly', () => {
    expect(centsToMoneyInput('14875')).toBe('148.75');
    expect(centsToMoneyInput('20000')).toBe('200');
    expect(centsToMoneyInput(5n)).toBe('0.05');
    expect(centsToMoneyInput('-150')).toBe('-1.50');
    expect(moneyInputToCents(centsToMoneyInput('146400'))).toBe(146400);
  });
});
