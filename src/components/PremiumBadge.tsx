import { formatPct, pctClass } from '../lib/format'

export function PremiumBadge({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="num text-muted">—</span>
  }

  const tone =
    value > 0.005
      ? 'bg-up/12 text-up ring-up/25'
      : value < -0.005
        ? 'bg-down/12 text-down ring-down/25'
        : 'bg-white/5 text-muted ring-white/10'

  return (
    <span
      className={`num inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${tone} ${pctClass(value)}`}
    >
      {formatPct(value)}
    </span>
  )
}
