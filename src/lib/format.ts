const DASH = '—'

export function formatDash(value: number | null | undefined): value is number {
  return value !== null && value !== undefined && Number.isFinite(value)
}

export function formatHexPrice(value: number | null | undefined): string {
  if (!formatDash(value)) return DASH
  const abs = Math.abs(value)
  const digits = abs >= 100 ? 2 : 4
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatUsdPrice(value: number | null | undefined): string {
  if (!formatDash(value)) return DASH
  const abs = Math.abs(value)
  if (abs === 0) return '$0'
  if (abs >= 1) {
    return `$${value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    })}`
  }
  if (abs >= 0.01) return `$${value.toFixed(4)}`
  if (abs >= 0.0001) return `$${value.toFixed(6)}`
  return `$${value.toPrecision(4)}`
}

export function formatUnitPrice(
  value: number | null | undefined,
  unit: 'HEX' | 'USD',
): string {
  return unit === 'USD' ? formatUsdPrice(value) : formatHexPrice(value)
}

export function formatCompact(value: number | null | undefined): string {
  if (!formatDash(value)) return DASH
  const abs = Math.abs(value)
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`
  if (abs >= 10_000) return `${(value / 1_000).toFixed(2)}K`
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 })
}

export function formatFull(value: number | null | undefined, digits = 2): string {
  if (!formatDash(value)) return DASH
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatPct(value: number | null | undefined): string {
  if (!formatDash(value)) return DASH
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatAxisDate(iso: string, timeframe: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  const date = new Date(Date.UTC(year, month - 1, day))
  if (timeframe === 'ALL') {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit',
      timeZone: 'UTC',
    })
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

export function pctClass(value: number | null | undefined): string {
  if (!formatDash(value)) return 'text-muted'
  if (value > 0.005) return 'text-up'
  if (value < -0.005) return 'text-down'
  return 'text-muted'
}
