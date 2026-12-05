export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(amount: number, currency: 'PKR' | 'USD' = 'PKR'): string {
  const safe = Number.isFinite(amount) ? roundMoney(amount) : 0;
  if (currency === 'USD') {
    return `$${Math.round(safe).toLocaleString('en-US')}`;
  }
  return `PKR ${Math.round(safe).toLocaleString('en-PK')}`;
}

export function formatCompactCurrency(amount: number, currency: 'PKR' | 'USD' = 'PKR'): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  const prefix = currency === 'USD' ? '$' : 'PKR ';
  if (abs >= 1_000_000) return `${sign}${prefix}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}${prefix}${(abs / 1_000).toFixed(0)}k`;
  return `${sign}${prefix}${Math.round(abs)}`;
}

export function formatDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function isOverdueDate(dueDate: string, todayIso = '2026-12-05'): boolean {
  if (!dueDate) return false;
  return dueDate.slice(0, 10) < todayIso.slice(0, 10);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}
