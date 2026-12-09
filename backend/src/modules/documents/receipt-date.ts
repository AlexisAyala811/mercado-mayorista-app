const commercialDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Lima',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function receiptCommercialDate(instant: Date): string {
  return commercialDate.format(instant);
}

/** Spec 025: the receipt prints its civil date as dd/mm/aaaa; anything else is printed unchanged. */
export function receiptDisplayDate(civilDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(civilDate);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : civilDate;
}

export function receiptCivilDateVersion(state: string, version: number): string {
  return `${state}:v${version}:date-lima-v1`;
}
