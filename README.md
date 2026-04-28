# PolySentinel

PolySentinel is an AI risk desk for onchain capital. It turns live Polymarket prediction markets into an early-warning system for wallets, treasuries, and agents, then routes policy breaches through research, risk, and execution agents before sending real onchain transactions.

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS with a strict monochrome design system
- Zustand for client state
- TanStack Query v5 for server data
- Wagmi v2 + Viem for wallet and transaction flows
- ConnectKit for wallet UX
- OpenAI API for policy parsing and agent analysis
- Polymarket Gamma and CLOB APIs for market discovery, odds, and history
- Uniswap v3 QuoterV2 and SwapRouter02 on Base for live quotes and execution calldata
- Recharts for odds charts and audit replay visuals

## Commands

```bash
npm install
npm run dev
npm run type-check
npm run build
npm run preview
```

## Data Sources

- Market browsing uses `https://gamma-api.polymarket.com/events`.
- Market search uses `https://gamma-api.polymarket.com/markets`.
- Price refresh and history use `https://clob.polymarket.com`.
- Agent analysis uses the OpenAI Chat Completions API.
- Swap quotes use Uniswap v3 QuoterV2 on Base through Alchemy.
- Approved execution uses the connected wallet through EIP-1193.

## Required Keys

- `VITE_ALCHEMY_API_KEY` in `.env` for Base RPC calls.
- `ps_openai_key` in localStorage from the Settings page for OpenAI calls.
- `ps_polymarket_key` in localStorage is optional.

## Local Storage Keys

- `ps_openai_key`
- `ps_polymarket_key`
- `ps_policies`
- `ps_audit`
- `ps_settings`
