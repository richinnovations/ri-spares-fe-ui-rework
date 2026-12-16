// Currency-aware price helpers for the listing. The backend sends `currency`
// per catalog row; render its symbol instead of assuming dollars.

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

/** Coerce anything (number, "$14.00", "14", null) to a number | null. */
export const toNumericPrice = (v: unknown): number | null => {
  if (typeof v === 'number' && !Number.isNaN(v)) return v;
  if (typeof v === 'string') {
    const n = parseFloat(v.replace(/[^0-9.]/g, ''));
    return Number.isNaN(n) ? null : n;
  }
  return null;
};

/** "₹1,234.00" / "$14.00" / "AED 12.00"; null when there is no price. */
export const formatPrice = (n: number | null, currency?: string | null): string | null => {
  if (n == null) return null;
  const code = currency?.toUpperCase() ?? '';
  const symbol = CURRENCY_SYMBOLS[code];
  const amount = n.toFixed(2);
  if (symbol) return `${symbol}${amount}`;
  return code ? `${code} ${amount}` : `$${amount}`;
};
