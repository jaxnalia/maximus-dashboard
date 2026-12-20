import {
  backingUsd,
  marketHex,
  marketUsd,
  premiumPct,
} from '../lib/transform'
import {
  formatCompact,
  formatFull,
  formatHexPrice,
  formatUsdPrice,
} from '../lib/format'
import { TOKEN_META } from '../lib/tokens'
import type { DailyRecord, Token } from '../types'
import { TOKENS } from '../types'
import { PremiumBadge } from './PremiumBadge'

interface OverviewProps {
  snapshots: DailyRecord[]
  selected: Token
  loading: boolean
  onSelect: (token: Token) => void
}

function snapshotMap(snapshots: DailyRecord[]): Map<Token, DailyRecord> {
  return new Map(snapshots.map((row) => [row.token, row]))
}

export function Overview({
  snapshots,
  selected,
  loading,
  onSelect,
}: OverviewProps) {
  const byToken = snapshotMap(snapshots)

  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
        <div>
          <h2 className="text-base font-semibold text-ink">Pool overview</h2>
          <p className="text-sm text-muted">Latest snapshot for all five perpetuals</p>
        </div>
      </div>

      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-surface-2/70 text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Token</th>
              <th className="px-4 py-3 font-semibold">Backing</th>
              <th className="px-4 py-3 font-semibold">Market</th>
              <th className="px-4 py-3 font-semibold">Premium</th>
              <th className="px-4 py-3 font-semibold">Cycle</th>
              <th className="px-4 py-3 font-semibold">T-Shares</th>
              <th className="px-4 py-3 font-semibold">Principal</th>
              <th className="px-4 py-3 font-semibold">Accrued yield</th>
              <th className="px-4 py-3 font-semibold">Supply</th>
            </tr>
          </thead>
          <tbody>
            {TOKENS.map((token) => {
              const row = byToken.get(token)
              const active = selected === token
              return (
                <tr
                  key={token}
                  onClick={() => onSelect(token)}
                  className={`cursor-pointer border-t border-line/80 transition ${
                    active ? 'bg-accent/8' : 'hover:bg-white/3'
                  }`}
                >
                  <td className="px-4 py-3">
                    <TokenName token={token} />
                  </td>
                  {loading && !row ? (
                    <td colSpan={8} className="px-4 py-3 text-muted">
                      Loading…
                    </td>
                  ) : (
                    <>
                      <td className="px-4 py-3">
                        <DualValue
                          primary={row ? formatHexPrice(row.backing_hex) : '—'}
                          secondary={row ? formatUsdPrice(backingUsd(row)) : '—'}
                          primarySuffix=" HEX"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <DualValue
                          primary={row ? formatHexPrice(marketHex(row)) : '—'}
                          secondary={row ? formatUsdPrice(marketUsd(row)) : '—'}
                          primarySuffix=" HEX"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <PremiumBadge value={row ? premiumPct(row) : null} />
                      </td>
                      <td className="num px-4 py-3">{row ? row.cycle : '—'}</td>
                      <td className="num px-4 py-3" title={row ? formatFull(row.t_shares) : undefined}>
                        {row ? formatCompact(row.t_shares) : '—'}
                      </td>
                      <td className="num px-4 py-3" title={row ? formatFull(row.principal_hex) : undefined}>
                        {row ? `${formatCompact(row.principal_hex)} HEX` : '—'}
                      </td>
                      <td className="num px-4 py-3" title={row ? formatFull(row.accrued_yield_hex) : undefined}>
                        {row ? `${formatCompact(row.accrued_yield_hex)} HEX` : '—'}
                      </td>
                      <td className="num px-4 py-3" title={row ? formatFull(row.total_supply) : undefined}>
                        {row ? formatCompact(row.total_supply) : '—'}
                      </td>
                    </>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 p-3 lg:hidden">
        {TOKENS.map((token) => {
          const row = byToken.get(token)
          const active = selected === token
          return (
            <button
              key={token}
              type="button"
              onClick={() => onSelect(token)}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-accent/40 bg-accent/8'
                  : 'border-line bg-surface-2/60'
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <TokenName token={token} />
                <PremiumBadge value={row ? premiumPct(row) : null} />
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Metric
                  label="Backing"
                  value={row ? `${formatHexPrice(row.backing_hex)} HEX` : '—'}
                  hint={row ? formatUsdPrice(backingUsd(row)) : '—'}
                />
                <Metric
                  label="Market"
                  value={
                    row && marketHex(row) !== null
                      ? `${formatHexPrice(marketHex(row))} HEX`
                      : '—'
                  }
                  hint={row ? formatUsdPrice(marketUsd(row)) : '—'}
                />
                <Metric label="Cycle" value={row ? String(row.cycle) : '—'} />
                <Metric
                  label="T-Shares"
                  value={row ? formatCompact(row.t_shares) : '—'}
                />
                <Metric
                  label="Principal"
                  value={row ? `${formatCompact(row.principal_hex)} HEX` : '—'}
                />
                <Metric
                  label="Accrued yield"
                  value={row ? `${formatCompact(row.accrued_yield_hex)} HEX` : '—'}
                />
                <Metric
                  label="Supply"
                  value={row ? formatCompact(row.total_supply) : '—'}
                />
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function TokenName({ token }: { token: Token }) {
  const meta = TOKEN_META[token]
  return (
    <div className="flex items-center gap-2">
      <span
        className="h-2.5 w-2.5 rounded-full"
        style={{ background: meta.accent }}
      />
      <div>
        <p className="font-semibold text-ink">{meta.label}</p>
        <p className="text-[11px] text-muted">{meta.hint}</p>
      </div>
    </div>
  )
}

function DualValue({
  primary,
  secondary,
  primarySuffix,
}: {
  primary: string
  secondary: string
  primarySuffix: string
}) {
  return (
    <div>
      <p className="num text-ink">
        {primary}
        {primary === '—' ? '' : primarySuffix}
      </p>
      <p className="num text-xs text-muted">{secondary}</p>
    </div>
  )
}

function Metric({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint?: string
}) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="num text-ink">{value}</p>
      {hint ? <p className="num text-xs text-muted">{hint}</p> : null}
    </div>
  )
}
