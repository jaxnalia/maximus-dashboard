export const CHAINS = ['pulsechain', 'ethereum'] as const
export type Chain = (typeof CHAINS)[number]

export const TOKENS = ['BASE', 'TRIO', 'LUCKY', 'DECI', 'MAXI'] as const
export type Token = (typeof TOKENS)[number]

export const UNITS = ['HEX', 'USD'] as const
export type Unit = (typeof UNITS)[number]

export const TIMEFRAMES = ['30D', '90D', '1Y', 'ALL'] as const
export type Timeframe = (typeof TIMEFRAMES)[number]

export interface DailyRecord {
  id: string
  chain: Chain
  token: Token
  date: string
  hex_day: number
  cycle: number
  backing_hex: number
  backing_usd: number
  market_price_hex: number
  market_price_usd: number
  hex_price_usd: number
  premium_discount_pct: number
  price_source: string
  total_supply: number
  t_shares: number
  principal_hex: number
  accrued_yield_hex: number
}

export interface ChartPoint {
  date: string
  hexDay: number
  cycle: number
  backing: number | null
  market: number | null
  premium: number | null
  principal: number
  yieldHex: number
  tShares: number
  totalSupply: number
}

export interface CycleTransition {
  date: string
  hexDay: number
  cycle: number
}

export interface PocketBaseList<T> {
  page: number
  perPage: number
  totalItems: number
  totalPages: number
  items: T[]
}
