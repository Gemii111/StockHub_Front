interface CurrencyConfig {
  symbol: string;
  code: string;
  position: 'before' | 'after';
}

const CURRENCY_MAP: Record<string, CurrencyConfig> = {
  'EGX': {
    symbol: 'LE',
    code: 'EGP',
    position: 'before'
  },
  'TADAWUL': {
    symbol: '﷼',
    code: 'SAR',
    position: 'after'
  },
  'ADX': {
    symbol: 'د.إ',
    code: 'AED',
    position: 'before'
  }
};

export function formatCurrency(amount: number, market: string, options?: Intl.NumberFormatOptions): string {
  const config = CURRENCY_MAP[market] || { symbol: '$', code: 'USD', position: 'before' };
  const formattedNumber = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options
  });

  return config.position === 'before'
    ? `${config.symbol} ${formattedNumber}`
    : `${formattedNumber} ${config.symbol}`;
}

export function getCurrencySymbol(market: string): string {
  return CURRENCY_MAP[market]?.symbol || '$';
} 