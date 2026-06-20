export interface CurrencyInfo {
  code: string
  symbol: string
  name: string
  /** rough static rate relative to USD (units of this currency per 1 USD) */
  perUsd: number
}

// Static reference rates. On-device app with no network — these are used to
// normalize multi-currency entries into a single base currency for totals.
export const CURRENCIES: CurrencyInfo[] = [
  { code: "USD", symbol: "$", name: "US Dollar", perUsd: 1 },
  { code: "EUR", symbol: "€", name: "Euro", perUsd: 0.92 },
  { code: "GBP", symbol: "£", name: "British Pound", perUsd: 0.79 },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", perUsd: 156 },
  { code: "INR", symbol: "₹", name: "Indian Rupee", perUsd: 83.4 },
  { code: "CAD", symbol: "$", name: "Canadian Dollar", perUsd: 1.37 },
  { code: "AUD", symbol: "$", name: "Australian Dollar", perUsd: 1.51 },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan", perUsd: 7.25 },
  { code: "BRL", symbol: "R$", name: "Brazilian Real", perUsd: 5.45 },
  { code: "MXN", symbol: "$", name: "Mexican Peso", perUsd: 18.1 },
  { code: "ZAR", symbol: "R", name: "South African Rand", perUsd: 18.6 },
  { code: "NGN", symbol: "₦", name: "Nigerian Naira", perUsd: 1480 },
  { code: "SGD", symbol: "$", name: "Singapore Dollar", perUsd: 1.35 },
  { code: "CHF", symbol: "Fr", name: "Swiss Franc", perUsd: 0.9 },
]

const byCode = new Map(CURRENCIES.map((c) => [c.code, c]))

export function getCurrency(code: string): CurrencyInfo {
  return byCode.get(code) ?? CURRENCIES[0]
}

/** Convert an amount from one currency to another using static rates. */
export function convert(amount: number, from: string, to: string): number {
  if (from === to) return amount
  const f = getCurrency(from)
  const t = getCurrency(to)
  const usd = amount / f.perUsd
  return usd * t.perUsd
}

export function formatMoney(
  amount: number,
  code: string,
  opts: { compact?: boolean } = {},
): string {
  const c = getCurrency(code)
  const noDecimals = code === "JPY" || code === "NGN"
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      notation: opts.compact ? "compact" : "standard",
      maximumFractionDigits: noDecimals ? 0 : 2,
      minimumFractionDigits: opts.compact ? 0 : noDecimals ? 0 : 2,
    }).format(amount)
  } catch {
    return `${c.symbol}${amount.toFixed(noDecimals ? 0 : 2)}`
  }
}
