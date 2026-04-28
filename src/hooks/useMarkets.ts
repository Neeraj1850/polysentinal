import { useCallback, useEffect, useRef } from 'react'
import marketStore from '../store/marketStore'
import usePolicyStore from '../store/policyStore'
import { getPriceHistory, refreshMarketPrices } from '../api/polymarket'
import type { PolymarketEvent } from '../types/market'
import type { Policy } from '../types/policy'

function isHistoryStale(points: { timestamp: number }[] | undefined): boolean {
  if (!points?.length) return true
  return Date.now() - points[points.length - 1].timestamp > 10 * 60 * 1000
}

export default function useMarkets() {
  const watchedMarkets = marketStore((state) => state.watchedMarkets)
  const priceHistory = marketStore((state) => state.priceHistory)
  const lastPolledAt = marketStore((state) => state.lastPolledAt)
  const isPolling = marketStore((state) => state.isPolling)
  const breachedPolicyIds = marketStore((state) => state.breachedPolicyIds)
  const updatePrices = marketStore((state) => state.updatePrices)
  const updateHistory = marketStore((state) => state.updateHistory)
  const setPolling = marketStore((state) => state.setPolling)
  const addBreachedPolicy = marketStore((state) => state.addBreachedPolicy)
  const removeBreachedPolicy = marketStore((state) => state.removeBreachedPolicy)
  const policies = usePolicyStore((state) => state.policies)
  const policiesRef = useRef(policies)
  const historyRef = useRef(priceHistory)
  const breachedPolicyIdsRef = useRef(breachedPolicyIds)

  useEffect(() => {
    policiesRef.current = policies
  }, [policies])

  useEffect(() => {
    historyRef.current = priceHistory
  }, [priceHistory])

  useEffect(() => {
    breachedPolicyIdsRef.current = breachedPolicyIds
  }, [breachedPolicyIds])

  const evaluatePolicies = useCallback(
    (markets: PolymarketEvent[], activePolicies: Policy[]) => {
      activePolicies.forEach((policy) => {
        if (policy.status !== 'active') return

        const market = markets.find((item) => item.id === policy.marketId)
        const outcome = market?.outcomes.find((item) => item.title === policy.outcome)
        if (!market || !outcome) return

        const now = Date.now()
        usePolicyStore.getState().setLastEvaluated(policy.id, now)

        const currentPrice = outcome.price * 100
        const breached =
          policy.triggerDirection === 'above'
            ? currentPrice > policy.threshold
            : currentPrice < policy.threshold

        if (breached) {
          if (!breachedPolicyIdsRef.current.includes(policy.id)) {
            usePolicyStore.getState().setLastTriggered(policy.id, now)
          }
          addBreachedPolicy(policy.id)
        } else {
          removeBreachedPolicy(policy.id)
        }
      })
    },
    [addBreachedPolicy, removeBreachedPolicy]
  )

  const fetchAndEvaluate = useCallback(async () => {
    setPolling(true)

    try {
      const currentMarkets = marketStore.getState().watchedMarkets
      const updated = await refreshMarketPrices(currentMarkets)
      updatePrices(updated)

      updated.forEach((market) => {
        const yesOutcome = market.outcomes.find((outcome) => outcome.title === 'Yes')
        if (!yesOutcome || !isHistoryStale(historyRef.current[yesOutcome.id])) return

        void getPriceHistory(yesOutcome.id)
          .then((points) => {
            updateHistory(yesOutcome.id, points)
          })
          .catch((error) => {
            console.error('Failed to update price history', error)
          })
      })

      evaluatePolicies(updated, policiesRef.current)
    } finally {
      setPolling(false)
    }
  }, [evaluatePolicies, setPolling, updateHistory, updatePrices])

  useEffect(() => {
    void fetchAndEvaluate()
    const interval = window.setInterval(() => void fetchAndEvaluate(), 30_000)

    return () => window.clearInterval(interval)
  }, [fetchAndEvaluate])

  return { watchedMarkets, isPolling, lastPolledAt, breachedPolicyIds }
}

export { useMarkets }
