import { CHAIN_META } from '../lib/tokens'
import { formatDate } from '../lib/format'
import type { Chain, DailyRecord, Unit } from '../types'
import { CHAINS, UNITS } from '../types'

interface HeaderProps {
  chain: Chain
  unit: Unit
  latest: DailyRecord | null
  loading: boolean
  onChainChange: (chain: Chain) => void
  onUnitChange: (unit: Unit) => void
}

export function Header({
  chain,
  unit,
  latest,
  loading,
  onChainChange,
  onUnitChange,
}: HeaderProps) {
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 grid h-11 w-11 place-items-center rounded-2xl border border-line bg-surface-2 text-accent shadow-[0_0_24px_rgba(62,224,197,0.18)]">
          <span className="num text-lg font-semibold">M</span>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Maximus DAO
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Maximus Perpetual Tracker
          </h1>
          <p className="mt-1 text-sm text-muted">
            BASE · TRIO · LUCKY · DECI · MAXI
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="seg" role="group" aria-label="Chain">
          {CHAINS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={chain === value}
              onClick={() => onChainChange(value)}
            >
              <span
                className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: CHAIN_META[value].accent }}
              />
              {CHAIN_META[value].label}
            </button>
          ))}
        </div>

        <div className="seg" role="group" aria-label="Unit">
          {UNITS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={unit === value}
              onClick={() => onUnitChange(value)}
            >
              {value}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-line bg-surface px-3 py-2">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
            Last updated
          </p>
          <p className="num text-sm text-ink">
            {loading && !latest
              ? 'Loading…'
              : latest
                ? `${formatDate(latest.date)} · HEX day ${latest.hex_day}`
                : '—'}
          </p>
        </div>
      </div>
    </header>
  )
}
