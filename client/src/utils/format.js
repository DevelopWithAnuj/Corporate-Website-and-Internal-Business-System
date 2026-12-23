export function formatDate(value, { locale = 'en-IN' } = {}) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(date);
}

export function formatPhone(value) {
  if (!value) return '';
  return String(value).replace(/[^\d+]/g, '');
}

export function formatMoney(
  value,
  { currency = 'INR', locale = 'en-IN' } = {},
) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}
