import { base, polygon } from 'wagmi/chains'

export const supportedChains = [base, polygon] as const

export const chainOptions = [
  { id: base.id, name: 'Base', key: 'base' as const, chain: base },
  { id: polygon.id, name: 'Polygon', key: 'polygon' as const, chain: polygon }
]

export type ChainKey = (typeof chainOptions)[number]['key']
