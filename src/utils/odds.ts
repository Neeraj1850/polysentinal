import type { Outcome, PricePoint } from '../types/market'

export function priceToPercent(price: number): string {
  return `${Math.round(price * 100)}%`
}

export function priceToPP(price: number): number {
  return Math.round(price * 100 * 10) / 10
}

export function delta24h(history: PricePoint[]): number {
  if (history.length < 2) return 0
  const now = history[history.length - 1].price
  const ago = history[0].price
  return Math.round((now - ago) * 1000) / 10
}

export function formatDelta(delta: number): string {
  if (delta > 0) return `+${delta}pp`
  if (delta < 0) return `${delta}pp`
  return '0pp'
}

export function isAboveThreshold(price: number, threshold: number): boolean {
  return price * 100 > threshold
}

export function isBelowThreshold(price: number, threshold: number): boolean {
  return price * 100 < threshold
}

export function midpointProbability(bid?: number, ask?: number, fallback = 0): number {
  if (typeof bid === 'number' && typeof ask === 'number' && bid > 0 && ask > 0) {
    return (bid + ask) / 2
  }

  return fallback
}

export function outcomeProbability(outcomes: Outcome[], title: string): number {
  return outcomes.find((outcome) => outcome.title === title)?.price ?? 0
}

export function thresholdBreached(
  price: number,
  direction: 'above' | 'below',
  threshold: number
): boolean {
  return direction === 'above' ? isAboveThreshold(price, threshold) : isBelowThreshold(price, threshold)
}

export function deltaFromThreshold(price: number, threshold: number): number {
  return price * 100 - threshold
}
