import { formatDate, formatHexPrice, formatPct, formatUsdPrice } from '../lib/format'
import type { ChartPoint, Unit } from '../types'

interface TooltipPayload {
  payload?: ChartPoint
}

interface ChartTooltipProps {
  active?: boolean
  payload?: TooltipPayload[]
  unit: Unit
  mode: 'price' | 'premium' | 'stake'
}

export function ChartTooltip({ active, payload, unit, mode }: ChartTooltipProps) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null

  return (
    <div className="min-w-[220px] rounded-xl border border-line bg-[#0b1118]/95 px-3 py-2.5 shadow-xl backdrop-blur">
      <p className="text-sm font-semibold text-ink">{formatDate(point.date)}</p>
      <p className="num mb-2 text-xs text-muted">
        HEX day {point.hexDay} · Cycle {point.cycle}
      </p>
      {mode === 'price' ? (
        <div className="space-y-1 text-sm">
          <Row
            label="Backing"
            value={
              unit === 'USD'
                ? formatUsdPrice(point.backing)
                : `${formatHexPrice(point.backing)} HEX`
            }
            color="#8b9cff"
          />
          <Row
            label="Market"
            value={
              unit === 'USD'
                ? formatUsdPrice(point.market)
                : point.market === null
                  ? '—'
                  : `${formatHexPrice(point.market)} HEX`
            }
            color="#3ee0c5"
          />
          <Row label="Premium" value={formatPct(point.premium)} color="#fbbf24" />
        </div>
      ) : null}
      {mode === 'premium' ? (
        <Row label="Premium / discount" value={formatPct(point.premium)} color="#3ee0c5" />
      ) : null}
      {mode === 'stake' ? (
        <div className="space-y-1 text-sm">
          <Row label="Principal" value={`${formatHexPrice(point.principal)} HEX`} color="#8b9cff" />
          <Row label="Accrued yield" value={`${formatHexPrice(point.yieldHex)} HEX`} color="#3ee0c5" />
          <Row label="T-Shares" value={formatHexPrice(point.tShares)} color="#fbbf24" />
          <Row label="Supply" value={formatHexPrice(point.totalSupply)} color="#f472b6" />
        </div>
      ) : null}
    </div>
  )
}

function Row({
  label,
  value,
  color,
}: {
  label: string
  value: string
  color: string
}) {
  return (
    <div className="flex items-center justify-between gap-6">
      <span className="flex items-center gap-2 text-muted">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
        {label}
      </span>
      <span className="num text-ink">{value}</span>
    </div>
  )
}
