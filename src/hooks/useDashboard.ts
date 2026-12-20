import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  fetchLatestSnapshots,
  fetchTokenHistory,
  getCachedHistory,
} from '../lib/api'
import { cycleTransitions, filterTimeframe, toChartPoint } from '../lib/transform'
import type {
  Chain,
  DailyRecord,
  Timeframe,
  Token,
  Unit,
} from '../types'

interface DashboardState {
  chain: Chain
  unit: Unit
  token: Token
  timeframe: Timeframe
  snapshots: DailyRecord[]
  history: DailyRecord[]
  snapshotsLoading: boolean
  historyLoading: boolean
  error: string | null
}

export function useDashboard() {
  const [chain, setChain] = useState<Chain>('pulsechain')
  const [unit, setUnit] = useState<Unit>('HEX')
  const [token, setToken] = useState<Token>('MAXI')
  const [timeframe, setTimeframe] = useState<Timeframe>('1Y')
  const [snapshots, setSnapshots] = useState<DailyRecord[]>([])
  const [history, setHistory] = useState<DailyRecord[]>([])
  const [snapshotsLoading, setSnapshotsLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const retry = useCallback(() => {
    setReloadKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    setSnapshotsLoading(true)
    setError(null)

    fetchLatestSnapshots(chain)
      .then((rows) => {
        if (cancelled) return
        setSnapshots(rows)
        setSnapshotsLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setSnapshots([])
        setSnapshotsLoading(false)
        setError(err instanceof Error ? err.message : 'Failed to load snapshots')
      })

    return () => {
      cancelled = true
    }
  }, [chain, reloadKey])

  useEffect(() => {
    let cancelled = false
    const cached = getCachedHistory(chain, token)
    if (cached) {
      setHistory(cached)
      setHistoryLoading(false)
      return
    }

    setHistory([])
    setHistoryLoading(true)

    fetchTokenHistory(chain, token)
      .then((rows) => {
        if (cancelled) return
        setHistory(rows)
        setHistoryLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setHistory([])
        setHistoryLoading(false)
        setError(err instanceof Error ? err.message : 'Failed to load history')
      })

    return () => {
      cancelled = true
    }
  }, [chain, token, reloadKey])

  const windowed = useMemo(
    () => filterTimeframe(history, timeframe),
    [history, timeframe],
  )

  const chartPoints = useMemo(
    () => windowed.map((record) => toChartPoint(record, unit)),
    [windowed, unit],
  )

  const transitions = useMemo(() => cycleTransitions(windowed), [windowed])

  const latestSnapshot = snapshots.find((row) => row.token === token) ?? null
  const headerRecord = snapshots[0] ?? latestSnapshot

  const state: DashboardState = {
    chain,
    unit,
    token,
    timeframe,
    snapshots,
    history,
    snapshotsLoading,
    historyLoading,
    error,
  }

  return {
    ...state,
    windowed,
    chartPoints,
    transitions,
    latestSnapshot,
    headerRecord,
    setChain,
    setUnit,
    setToken,
    setTimeframe,
    retry,
  }
}
