import type { Outcome } from '../types/market'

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
  const normalized = threshold / 100
  return direction === 'above' ? price >= normalized : price <= normalized
}

export function deltaFromThreshold(price: number, threshold: number): number {
  return price * 100 - threshold
}
