import { formatMoney } from './format-money.js';

describe('formatMoney', () => {
  it('writes whole soles without decimals and keeps real cents', () => {
    expect(formatMoney('0')).toBe('S/ 0');
    expect(formatMoney('5')).toBe('S/ 0.05');
    expect(formatMoney('224900')).toBe('S/ 2249');
  });

  it('keeps the sign of a negative amount', () => {
    expect(formatMoney('-37483')).toBe('-S/ 374.83');
  });

  it('does not lose precision beyond what a double can hold', () => {
    expect(formatMoney('9007199254740993')).toBe('S/ 90071992547409.93');
  });
});
