import { formatCivilDate, formatInstantDate, formatInstantDateTime, formatLocalDateInput, formatLimaDateInput, formatLimaDateTime, formatLimaDate, isValidCivilDate, isValidDateInput, parseDateInput } from '../../src/domain/shared/date';

it('validates real civil dates including leap years without rolling into another month', () => {
  expect(isValidCivilDate('2024-02-29')).toBe(true);
  expect(isValidCivilDate('0001-01-01')).toBe(true);
  expect(isValidCivilDate('0000-01-01')).toBe(false);
  for (const date of ['2026-02-29', '2026-02-30', '2026-04-31', '2026-13-01', '2026-00-01', '2026-10-00', '2026-1-01']) expect(isValidCivilDate(date)).toBe(false);
});

describe('local operation dates', () => {
  it('uses calendar fields from the device instead of the UTC date', () => {
    expect(formatLocalDateInput(new Date(2026, 8, 30, 23, 45))).toBe('2026-09-30');
  });
});

it('uses Lima across UTC midnight and fails clearly for invalid saved timestamps', () => {
  const instant = '2026-10-27T00:16:40.371Z';
  expect(formatLimaDateInput(new Date(instant))).toBe('2026-10-26');
  expect(formatLimaDateTime(instant)).toBe('26/10/2026 19:16 (Lima)');
  expect(formatLimaDate(instant)).toBe('26/10/2026 (Lima)');
  expect(formatLimaDateTime('invalid')).toBe('Fecha no disponible');
  expect(formatLimaDate('invalid')).toBe('Fecha no disponible');
});

describe('spec 025: day/month/year', () => {
  it('shows civil dates as dd/mm/aaaa without moving the day', () => {
    expect(formatCivilDate('2026-11-28')).toBe('28/11/2026');
    expect(formatCivilDate('2026-01-05T00:00:00.000Z')).toBe('05/01/2026');
    expect(formatCivilDate('')).toBe('');
    expect(formatCivilDate(null)).toBe('');
    expect(formatCivilDate('sin fecha')).toBe('sin fecha');
  });

  it('shows instants in Lima with a 24-hour clock', () => {
    expect(formatInstantDate('2026-10-27T00:16:40.371Z')).toBe('26/10/2026');
    expect(formatInstantDateTime('2026-11-29T00:37:00.000Z')).toBe('28/11/2026 19:37');
    expect(formatInstantDateTime('2026-11-28T05:05:00.000Z')).toBe('28/11/2026 00:05');
    expect(formatInstantDateTime('2026-11-28T17:00:00.000Z', 'UTC')).toBe('28/11/2026 17:00');
    expect(formatInstantDate('invalid')).toBe('');
    expect(formatInstantDateTime(null)).toBe('');
  });

  it('reads typed dates in dd/mm/aaaa, with one-digit day or month, and rejects dates that do not exist', () => {
    expect(parseDateInput('28/11/2026')).toBe('2026-11-28');
    expect(parseDateInput(' 5/3/2026 ')).toBe('2026-03-05');
    expect(parseDateInput('2026-03-05')).toBe('2026-03-05');
    expect(parseDateInput('29/02/2024')).toBe('2024-02-29');
    for (const text of ['31/02/2026', '29/02/2026', '00/01/2026', '12/13/2026', '28-11-2026', '28/11/26', '']) expect(parseDateInput(text)).toBeNull();
    expect(isValidDateInput('31/12/2026')).toBe(true);
    expect(isValidDateInput('31/04/2026')).toBe(false);
  });
});
