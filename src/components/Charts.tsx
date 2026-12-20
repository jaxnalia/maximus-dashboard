import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ReactNode } from 'react'
import {
  formatAxisDate,
  formatCompact,
  formatFull,
  formatPct,
} from '../lib/format'
import { TOKEN_META } from '../lib/tokens'
import type {
  ChartPoint,
  CycleTransition,
  DailyRecord,
  Timeframe,
  Token,
  Unit,
} from '../types'
import { TIMEFRAMES } from '../types'
import { ChartTooltip } from './ChartTooltip'

interface ChartsProps {
  token: Token
  unit: Unit
  timeframe: Timeframe
  points: ChartPoint[]
  latest: DailyRecord | null
  transitions: CycleTransition[]
  loading: boolean
  onTimeframeChange: (timeframe: Timeframe) => void
}

export function Charts({
  token,
  unit,
  timeframe,
  points,
  latest,
  transitions,
  loading,
  onTimeframeChange,
}: ChartsProps) {
  const meta = TOKEN_META[token]
  const yieldShare =
    latest && latest.principal_hex + latest.accrued_yield_hex > 0
      ? (latest.accrued_yield_hex /
          (latest.principal_hex + latest.accrued_yield_hex)) *
        100
      : null
  const hasMarket = points.some((point) => point.market !== null)
  const hasPremium = points.some((point) => point.premium !== null)
  const premiumDomain = getPremiumDomain(points)
  const premiumTicks = getPremiumTicks(premiumDomain)
  const chartMargin = { top: 8, right: 28, left: 4, bottom: 4 }
  const priceAxisWidth = unit === 'USD' ? 86 : 56

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink">
            <span style={{ color: meta.accent }}>{meta.label}</span> history
          </h2>
          <p className="text-sm text-muted">
            Backing, market price, premium, and stake accounting
          </p>
        </div>
        <div className="seg" role="group" aria-label="Timeframe">
          {TIMEFRAMES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={timeframe === value}
              onClick={() => onTimeframeChange(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard
          title="Backing value vs market price"
          subtitle={
            hasMarket
              ? `Priced in ${unit}`
              : `Priced in ${unit} · market price unavailable`
          }
        >
          {loading ? (
            <ChartSkeleton />
          ) : (
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={points} margin={chartMargin}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value: string) => formatAxisDate(value, timeframe)}
                    minTickGap={36}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tickFormatter={(value: number) =>
                      unit === 'USD' ? formatUsdTick(value) : formatHexTick(value)
                    }
                    width={priceAxisWidth}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={<ChartTooltip unit={unit} mode="price" />}
                    cursor={{ stroke: '#3ee0c5', strokeOpacity: 0.25 }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="backing"
                    name="Backing"
                    stroke="#8b9cff"
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                  {hasMarket ? (
                    <Line
                      type="monotone"
                      dataKey="market"
                      name="Market"
                      stroke="#3ee0c5"
                      strokeWidth={2}
                      dot={false}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  ) : null}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Premium / discount"
          subtitle="Market vs backing, centered on 0%"
        >
          {loading ? (
            <ChartSkeleton />
          ) : !hasPremium ? (
            <ChartEmpty message="No liquid market price in this window" />
          ) : (
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={points} margin={chartMargin}>
                  <defs>
                    <linearGradient id="premiumFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3ee0c5" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#3ee0c5" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value: string) => formatAxisDate(value, timeframe)}
                    minTickGap={36}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    domain={premiumDomain}
                    ticks={premiumTicks}
                    tickFormatter={(value: number) => `${value.toFixed(0)}%`}
                    width={52}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={<ChartTooltip unit={unit} mode="premium" />}
                    cursor={{ stroke: '#3ee0c5', strokeOpacity: 0.25 }}
                  />
                  <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" />
                  <Area
                    type="monotone"
                    dataKey="premium"
                    name="Premium"
                    stroke="#3ee0c5"
                    fill="url(#premiumFill)"
                    strokeWidth={2}
                    baseValue={0}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      <ChartCard
        title="Stake & yield breakdown"
        subtitle="Principal HEX stacked with accrued yield"
      >
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
          <Stat label="T-Shares" value={latest ? formatFull(latest.t_shares) : '—'} />
          <Stat label="Total supply" value={latest ? formatCompact(latest.total_supply) : '—'} />
          <Stat
            label="Principal"
            value={latest ? `${formatCompact(latest.principal_hex)} HEX` : '—'}
          />
          <Stat
            label="Accrued yield"
            value={latest ? `${formatCompact(latest.accrued_yield_hex)} HEX` : '—'}
          />
          <Stat
            label="Yield share"
            value={yieldShare === null ? '—' : formatPct(yieldShare).replace('+', '')}
          />
        </div>
        {transitions.length > 0 ? (
          <div className="mb-4 flex flex-wrap gap-2">
            {transitions.map((item) => (
              <span
                key={`${item.hexDay}-${item.cycle}`}
                className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-xs text-muted"
              >
                Cycle {item.cycle} · {item.date} · day {item.hexDay}
              </span>
            ))}
          </div>
        ) : null}
        {loading ? (
          <ChartSkeleton />
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={chartMargin}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value: string) => formatAxisDate(value, timeframe)}
                  minTickGap={36}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={(value: number) => formatCompact(value)}
                  width={56}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={<ChartTooltip unit={unit} mode="stake" />}
                  cursor={{ stroke: '#3ee0c5', strokeOpacity: 0.25 }}
                />
                <Legend />
                {transitions.map((item) => (
                  <ReferenceLine
                    key={`cycle-${item.hexDay}`}
                    x={item.date}
                    stroke="#64748b"
                    strokeDasharray="3 3"
                  />
                ))}
                <Area
                  type="monotone"
                  dataKey="principal"
                  name="Principal"
                  stackId="stake"
                  stroke="#8b9cff"
                  fill="#8b9cff"
                  fillOpacity={0.35}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="yieldHex"
                  name="Accrued yield"
                  stackId="stake"
                  stroke="#3ee0c5"
                  fill="#3ee0c5"
                  fillOpacity={0.35}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
    </section>
  )
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <p className="text-xs text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}

function ChartSkeleton() {
  return (
    <div className="grid h-[320px] place-items-center rounded-xl border border-dashed border-line text-sm text-muted">
      Loading history…
    </div>
  )
}

function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="grid h-[320px] place-items-center rounded-xl border border-dashed border-line px-6 text-center text-sm text-muted">
      {message}
    </div>
  )
}

function getPremiumDomain(points: ChartPoint[]): [number, number] {
  const values = points
    .map((point) => point.premium)
    .filter((value): value is number => value !== null)
  if (values.length === 0) return [-10, 10]
  const min = Math.min(0, ...values)
  const max = Math.max(0, ...values)
  const pad = Math.max(2, (max - min) * 0.08)
  return [Math.floor(min - pad), Math.ceil(max + pad)]
}

function getPremiumTicks([min, max]: [number, number]): number[] {
  const span = max - min
  const step = span <= 20 ? 5 : span <= 50 ? 10 : span <= 120 ? 20 : 25
  const ticks = new Set<number>([0])
  const start = Math.ceil(min / step) * step
  for (let value = start; value <= max + 0.001; value += step) {
    ticks.add(Number(value.toFixed(0)))
  }
  return [...ticks].sort((a, b) => a - b)
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface-2/70 px-3 py-2">
      <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="num mt-1 text-sm text-ink">{value}</p>
    </div>
  )
}

function formatHexTick(value: number): string {
  if (Math.abs(value) >= 100) return value.toFixed(0)
  return value.toFixed(2)
}

function formatUsdTick(value: number): string {
  const abs = Math.abs(value)
  if (abs === 0) return '$0.000000'
  if (abs >= 0.01) return `$${value.toFixed(4)}`
  if (abs >= 0.0001) return `$${value.toFixed(6)}`
  return `$${value.toPrecision(3)}`
}
