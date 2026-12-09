// Spec 025: every date the user sees or types is day/month/year (dd/mm/aaaa),
// with the time in 24 hours. Between the app and the server dates stay ISO
// (aaaa-mm-dd); these helpers convert only at the screen (CL-25-01). The text is
// built from parts instead of toLocaleString, whose output varies by device
// (CL-25-02).

const LIMA = 'America/Lima';

export function isValidCivilDate(value: string): boolean {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function formatLocalDateInput(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatLimaDateInput(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: LIMA, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

/** «2026-11-28» (or an ISO timestamp starting with it) → «28/11/2026». Anything else is returned unchanged. */
export function formatCivilDate(value: string | null | undefined): string {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

/** Reads a typed «28/11/2026» or «5/3/2026» (an ISO date is also accepted) as «2026-11-28»; null when it is not a real date. */
export function parseDateInput(value: string): string | null {
  const text = value.trim();
  if (isValidCivilDate(text)) return text;
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const iso = `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
  return isValidCivilDate(iso) ? iso : null;
}

/** True when the typed text is a real date in dd/mm/aaaa (or ISO). */
export function isValidDateInput(value: string): boolean {
  return parseDateInput(value) !== null;
}

function instantParts(value: string | Date, timeZone: string) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? '';
  return { date: `${part('day')}/${part('month')}/${part('year')}`, time: `${part('hour')}:${part('minute')}` };
}

/** An instant as «28/11/2026» in Lima (or the given zone); empty text when it is not a date. */
export function formatInstantDate(value: string | Date | null | undefined, timeZone = LIMA): string {
  return (value && instantParts(value, timeZone)?.date) || '';
}

/** An instant as «28/11/2026 19:37» in Lima (or the given zone); empty text when it is not a date. */
export function formatInstantDateTime(value: string | Date | null | undefined, timeZone = LIMA): string {
  const parts = value ? instantParts(value, timeZone) : null;
  return parts ? `${parts.date} ${parts.time}` : '';
}

export function formatLimaDateTime(value: string): string {
  const text = formatInstantDateTime(value);
  return text ? `${text} (Lima)` : 'Fecha no disponible';
}

export function formatLimaDate(value: string): string {
  const text = formatInstantDate(value);
  return text ? `${text} (Lima)` : 'Fecha no disponible';
}
