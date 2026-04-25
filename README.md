# PolySentinel

PolySentinel is an AI risk desk for onchain capital. It turns prediction markets into an early-warning system for wallets, treasuries, and agents, then routes the response through a research agent, risk agent, and execution agent before offering a safe rebalance path onchain.

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS with a strict monochrome design system
- Zustand for client state
- TanStack Query v5 for server data
- Wagmi v2 + Viem for wallet and transaction flows
- ConnectKit for wallet UX
- Claude Sonnet 4 integration with deterministic fallback streaming
- Polymarket market discovery and fallback mock data
- Uniswap-style quote simulation helpers
- Recharts for sparklines and replay visuals

## Current demo path

1. Open the dashboard and view the seeded watchlist.
2. Create a policy on `/policies` using plain English.
3. Return to `/` and click `Simulate Trigger`.
4. Review the agent debate on `/run/:runId`.
5. Approve the simulated transaction.
6. Inspect the completed audit trail on `/audit/:runId`.

## Commands

```bash
npm install
npm run dev
npm run type-check
npm run build
npm run preview
```

## Notes on data sources

- Market discovery currently uses Polymarket discovery endpoints with graceful mock fallback when network calls fail.
- Order-book and price history helpers are stubbed for hackathon reliability.
- Claude parsing and agent streaming work with a locally stored Anthropic API key, but every path also has a deterministic fallback so the demo never blocks on external services.

## Important local storage keys

- `ps_anthropic_key`
- `ps_polymarket_key`
- `ps_policies`
- `ps_agent_runs`
- `ps_audit`

## Known gaps

- Connect wallet flow is wired, but execution still falls back to a simulated receipt when no wallet is available.
- Uniswap quoting is deterministic demo logic right now rather than a live routed quoter integration.
- The older static prototype files at the repo root (`app.js`, `styles.css`) are still present but unused by the Vite app.
