import { parseDateInput } from '@/domain/shared/date';

// Spec 025: the dates are typed as dd/mm/aaaa (aaaa-mm-dd is also read).
export function validateAnalyticsPeriod(typedFrom: string, typedTo: string): string | null {
  const from = parseDateInput(typedFrom);
  const to = parseDateInput(typedTo);
  if (!from || !to) return 'Escribe fechas válidas con el formato dd/mm/aaaa.';
  const days = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000;
  return days < 0 || days > 365 ? 'Selecciona un periodo ordenado de hasta 366 días.' : null;
}
