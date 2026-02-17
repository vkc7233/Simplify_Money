/**
 * Format a number as currency with proper commas and decimals
 */
export const formatCurrency = (
  value: number,
  currency: string = 'USD',
  decimals: number = 2
): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

/**
 * Get USD -> INR exchange rate from env or use sensible default.
 * Set `EXPO_PUBLIC_USD_INR_RATE` to override (e.g. 82.50)
 */
export const getUsdToInrRate = (): number => {
  const env = process.env.EXPO_PUBLIC_USD_INR_RATE || process.env.USDtoINR_RATE;
  const parsed = env ? Number(env) : NaN;
  return !isNaN(parsed) && parsed > 0 ? parsed : 82.5;
};

/**
 * Return the primary formatted currency and a secondary converted currency (USD <-> INR).
 */
export const formatCurrencyBoth = (
  value: number,
  currency: string = 'USD',
  decimals: number = 2
): { primary: string; secondary: string | null; secondaryCurrency: string | null } => {
  const primary = formatCurrency(value, currency, decimals);

  // If primary is USD, convert to INR
  if (currency === 'USD') {
    const rate = getUsdToInrRate();
    const inrValue = value * rate;
    const secondary = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(inrValue);

    return { primary, secondary, secondaryCurrency: 'INR' };
  }

  // If primary is INR, convert to USD
  if (currency === 'INR') {
    const rate = getUsdToInrRate();
    const usdValue = value / rate;
    const secondary = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(usdValue);

    return { primary, secondary, secondaryCurrency: 'USD' };
  }

  // Other currencies: no conversion available
  return { primary, secondary: null, secondaryCurrency: null };
};

/**
 * Format a percentage value with sign
 */
export const formatPercentage = (value: number): string => {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
};

/**
 * Format a timestamp into a readable date/time string
 */
export const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

/**
 * Format a timestamp to relative time (e.g., "2 minutes ago")
 */
export const formatRelativeTime = (timestamp: string): string => {
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now.getTime() - then.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);

  if (diffSec < 60) {
    return 'Just now';
  } else if (diffMin < 60) {
    return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
  } else if (diffHour < 24) {
    return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
  } else {
    return formatTimestamp(timestamp);
  }
};

/**
 * Get metal color based on metal type
 */
export const getMetalColor = (metalName: string): string => {
  const name = metalName.toUpperCase();
  if (name.includes('GOLD')) return '#FFD700';
  if (name.includes('SILVER')) return '#C0C0C0';
  if (name.includes('PLATINUM')) return '#E5E4E2';
  if (name.includes('PALLADIUM')) return '#CED0DD';
  return '#3B82F6';
};
