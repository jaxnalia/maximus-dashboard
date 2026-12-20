import type {
  ChartPoint,
  CycleTransition,
  DailyRecord,
  Timeframe,
  Unit,
} from '../types'

export function hasMarketPrice(record: DailyRecord): boolean {
  return record.price_source !== 'none' && record.market_price_hex !== 0
}

export function hasUsdPrice(record: DailyRecord): boolean {
  return record.hex_price_usd !== 0
}

export function marketHex(record: DailyRecord): number | null {
  return hasMarketPrice(record) ? record.market_price_hex : null
}

export function marketUsd(record: DailyRecord): number | null {
  return hasMarketPrice(record) && hasUsdPrice(record)
    ? record.market_price_usd
    : null
}

export function backingUsd(record: DailyRecord): number | null {
  return hasUsdPrice(record) ? record.backing_usd : null
}

export function premiumPct(record: DailyRecord): number | null {
  return hasMarketPrice(record) ? record.premium_discount_pct : null
}

export function toChartPoint(record: DailyRecord, unit: Unit): ChartPoint {
  const usdOk = hasUsdPrice(record)
  const marketOk = hasMarketPrice(record)

  let backing: number | null
  let market: number | null
  if (unit === 'HEX') {
    backing = record.backing_hex
    market = marketOk ? record.market_price_hex : null
  } else {
    backing = usdOk ? record.backing_usd : null
    market = marketOk && usdOk ? record.market_price_usd : null
  }

  return {
    date: record.date,
    hexDay: record.hex_day,
    cycle: record.cycle,
    backing,
    market,
    premium: marketOk ? record.premium_discount_pct : null,
    principal: record.principal_hex,
    yieldHex: record.accrued_yield_hex,
    tShares: record.t_shares,
    totalSupply: record.total_supply,
  }
}

export function filterTimeframe(
  records: DailyRecord[],
  timeframe: Timeframe,
): DailyRecord[] {
  if (timeframe === 'ALL' || records.length === 0) return records
  const windowDays = timeframe === '30D' ? 30 : timeframe === '90D' ? 90 : 365
  const lastDay = records[records.length - 1]?.hex_day ?? 0
  const cutoff = lastDay - windowDays + 1
  return records.filter((record) => record.hex_day >= cutoff)
}

export function cycleTransitions(records: DailyRecord[]): CycleTransition[] {
  const transitions: CycleTransition[] = []
  let previous: number | null = null
  for (const record of records) {
    if (previous !== null && record.cycle !== previous) {
      transitions.push({
        date: record.date,
        hexDay: record.hex_day,
        cycle: record.cycle,
      })
    }
    previous = record.cycle
  }
  return transitions
}

export function latestRecord(records: DailyRecord[]): DailyRecord | null {
  return records.length > 0 ? records[records.length - 1] : null
}
