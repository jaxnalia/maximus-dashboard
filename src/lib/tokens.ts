import type { Chain, Token } from '../types'
import { TOKENS } from '../types'

export const TOKEN_META: Record<
  Token,
  { label: string; accent: string; hint: string }
> = {
  BASE: { label: 'BASE', accent: '#60a5fa', hint: '365-day stake cycle' },
  TRIO: { label: 'TRIO', accent: '#a78bfa', hint: '1,095-day stake cycle' },
  LUCKY: { label: 'LUCKY', accent: '#34d399', hint: '3,333-day stake cycle' },
  DECI: { label: 'DECI', accent: '#fbbf24', hint: '5,555-day stake cycle' },
  MAXI: { label: 'MAXI', accent: '#f472b6', hint: '5,555-day stake cycle' },
}

export const CHAIN_META: Record<Chain, { label: string; accent: string }> = {
  pulsechain: { label: 'PulseChain', accent: '#e879f9' },
  ethereum: { label: 'Ethereum', accent: '#818cf8' },
}

export function isToken(value: string): value is Token {
  return (TOKENS as readonly string[]).includes(value)
}

export function isChain(value: string): value is Chain {
  return value === 'pulsechain' || value === 'ethereum'
}
