import { Charts } from './components/Charts'
import { Header } from './components/Header'
import { Overview } from './components/Overview'
import { useDashboard } from './hooks/useDashboard'

export default function App() {
  const dash = useDashboard()

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1400px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <Header
        chain={dash.chain}
        unit={dash.unit}
        latest={dash.headerRecord}
        loading={dash.snapshotsLoading}
        onChainChange={dash.setChain}
        onUnitChange={dash.setUnit}
      />

      {dash.error ? (
        <div className="card flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-down">{dash.error}</p>
          <button
            type="button"
            onClick={dash.retry}
            className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm font-semibold text-ink"
          >
            Retry
          </button>
        </div>
      ) : null}

      <Overview
        snapshots={dash.snapshots}
        selected={dash.token}
        loading={dash.snapshotsLoading}
        onSelect={dash.setToken}
      />

      <Charts
        token={dash.token}
        unit={dash.unit}
        timeframe={dash.timeframe}
        points={dash.chartPoints}
        latest={dash.latestSnapshot}
        transitions={dash.transitions}
        loading={dash.historyLoading}
        onTimeframeChange={dash.setTimeframe}
      />
    </div>
  )
}
