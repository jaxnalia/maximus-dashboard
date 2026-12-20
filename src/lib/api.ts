import type { Chain, DailyRecord, PocketBaseList, Token } from '../types'
import { TOKENS } from '../types'
import { isChain, isToken } from './tokens'

const API_BASE =
  'https://db.pulsechain.wtf/api/collections/maximus_perpetual_daily/records'
const PER_PAGE = 500
const FIELDS = [
  'id',
  'chain',
  'token',
  'date',
  'hex_day',
  'cycle',
  'backing_hex',
  'backing_usd',
  'market_price_hex',
  'market_price_usd',
  'hex_price_usd',
  'premium_discount_pct',
  'price_source',
  'total_supply',
  't_shares',
  'principal_hex',
  'accrued_yield_hex',
].join(',')

const historyCache = new Map<string, DailyRecord[]>()
const historyInflight = new Map<string, Promise<DailyRecord[]>>()

function cacheKey(chain: Chain, token: Token): string {
  return `${chain}:${token}`
}

function asRecord(raw: unknown): DailyRecord | null {
  if (!raw || typeof raw !== 'object') return null
  const row = raw as Record<string, unknown>
  if (typeof row.chain !== 'string' || !isChain(row.chain)) return null
  if (typeof row.token !== 'string' || !isToken(row.token)) return null
  if (typeof row.date !== 'string' || typeof row.id !== 'string') return null

  return {
    id: row.id,
    chain: row.chain,
    token: row.token,
    date: row.date,
    hex_day: Number(row.hex_day),
    cycle: Number(row.cycle),
    backing_hex: Number(row.backing_hex),
    backing_usd: Number(row.backing_usd),
    market_price_hex: Number(row.market_price_hex),
    market_price_usd: Number(row.market_price_usd),
    hex_price_usd: Number(row.hex_price_usd),
    premium_discount_pct: Number(row.premium_discount_pct),
    price_source: typeof row.price_source === 'string' ? row.price_source : 'none',
    total_supply: Number(row.total_supply),
    t_shares: Number(row.t_shares),
    principal_hex: Number(row.principal_hex),
    accrued_yield_hex: Number(row.accrued_yield_hex),
  }
}

async function fetchPage(
  params: Record<string, string>,
): Promise<PocketBaseList<DailyRecord>> {
  const url = new URL(API_BASE)
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  const response = await fetch(url, {
    signal: AbortSignal.timeout(20_000),
  })
  if (!response.ok) {
    throw new Error(`PocketBase request failed (${response.status})`)
  }

  const payload = (await response.json()) as PocketBaseList<unknown>
  const items = (payload.items ?? [])
    .map(asRecord)
    .filter((row): row is DailyRecord => row !== null)

  return {
    page: payload.page,
    perPage: payload.perPage,
    totalItems: payload.totalItems,
    totalPages: payload.totalPages,
    items,
  }
}

export async function fetchLatestSnapshots(chain: Chain): Promise<DailyRecord[]> {
  const page = await fetchPage({
    filter: `(chain="${chain}")`,
    sort: '-hex_day',
    perPage: '20',
    page: '1',
    fields: FIELDS,
  })

  const latest = new Map<Token, DailyRecord>()
  for (const record of page.items) {
    if (!latest.has(record.token)) latest.set(record.token, record)
  }

  return TOKENS.map((token) => latest.get(token)).filter(
    (record): record is DailyRecord => record !== undefined,
  )
}

async function loadHistory(chain: Chain, token: Token): Promise<DailyRecord[]> {
  const filter = `(chain="${chain}" && token="${token}")`
  const first = await fetchPage({
    filter,
    sort: 'hex_day',
    perPage: String(PER_PAGE),
    page: '1',
    fields: FIELDS,
  })

  const pages: DailyRecord[][] = [first.items]
  if (first.totalPages > 1) {
    const rest = await Promise.all(
      Array.from({ length: first.totalPages - 1 }, (_, index) =>
        fetchPage({
          filter,
          sort: 'hex_day',
          perPage: String(PER_PAGE),
          page: String(index + 2),
          fields: FIELDS,
        }),
      ),
    )
    for (const page of rest) pages.push(page.items)
  }

  return pages
    .flat()
    .filter((record) => record.chain === chain && record.token === token)
    .sort((a, b) => a.hex_day - b.hex_day)
}

export function getCachedHistory(
  chain: Chain,
  token: Token,
): DailyRecord[] | undefined {
  return historyCache.get(cacheKey(chain, token))
}

export async function fetchTokenHistory(
  chain: Chain,
  token: Token,
): Promise<DailyRecord[]> {
  const key = cacheKey(chain, token)
  const cached = historyCache.get(key)
  if (cached) return cached

  const pending = historyInflight.get(key)
  if (pending) return pending

  const request = loadHistory(chain, token)
    .then((rows) => {
      historyCache.set(key, rows)
      historyInflight.delete(key)
      return rows
    })
    .catch((error: unknown) => {
      historyInflight.delete(key)
      throw error
    })

  historyInflight.set(key, request)
  return request
}
