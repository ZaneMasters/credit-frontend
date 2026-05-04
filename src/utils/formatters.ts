const CURRENCY_FORMATTER = new Intl.NumberFormat('es-EC', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
});

const DATE_FORMATTER = new Intl.DateTimeFormat('es-EC', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatCurrency(value: number): string {
  return CURRENCY_FORMATTER.format(value);
}

export function formatDate(iso: string): string {
  return DATE_FORMATTER.format(new Date(iso));
}

export function calcCuotaMensual(monto: number, anios: number): number {
  if (anios <= 0) return 0;
  return monto / (anios * 12);
}

export function shortId(uuid: string): string {
  return `${uuid.slice(0, 8)}…`;
}

export function scoreColor(score: number): string {
  if (score > 80) return '#10b981';
  if (score > 60) return '#f59e0b';
  return '#ef4444';
}
