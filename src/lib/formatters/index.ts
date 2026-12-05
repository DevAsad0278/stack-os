/**
 * Decimal-safe currency & date formatters.
 * All monetary amounts are stored as integer PKR (or integer minor units) to avoid floating-point drift.
 */

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(amount: number, currency: 'PKR' | 'USD' = 'PKR'): string {
  const safe = Number.isFinite(amount) ? roundMoney(amount) : 0;
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(safe);
  }
  return `PKR ${new Intl.NumberFormat('en-PK', {
    maximumFractionDigits: 0,
  }).format(safe)}`;
}

export function formatCompactCurrency(amount: number, currency: 'PKR' | 'USD' = 'PKR'): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  const prefix = currency === 'USD' ? '$' : 'PKR ';
  if (abs >= 1_000_000) {
    return `${sign}${prefix}${(abs / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${prefix}${(abs / 1_000).toFixed(0)}k`;
  }
  return `${sign}${prefix}${Math.round(abs)}`;
}

export function formatDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatDateTime(isoDateTime: string): string {
  if (!isoDateTime) return '—';
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) return isoDateTime;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function isOverdueDate(dueDate: string, todayIso = '2026-12-05'): boolean {
  if (!dueDate) return false;
  return dueDate.slice(0, 10) < todayIso.slice(0, 10);
}
