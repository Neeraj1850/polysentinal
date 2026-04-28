import { Line, LineChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts'
import type { PricePoint } from '../../types/market'
import { priceToPercent } from '../../utils/odds'

interface OddsSparklineProps {
  history?: PricePoint[]
  data?: PricePoint[]
  height?: number
}

function OddsSparkline({ history, data, height = 64 }: OddsSparklineProps) {
  const points = history ?? data ?? []

  if (points.length < 2) {
    return (
      <div
        className="flex items-center justify-center text-xs text-zinc-600"
        style={{ height }}
      >
        —
      </div>
    )
  }

  return (
    <ResponsiveContainer height={height} width="100%">
      <LineChart data={points} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <Line
          dataKey="price"
          dot={false}
          isAnimationActive={false}
          stroke="#ffffff"
          strokeWidth={1.5}
          type="monotone"
        />
        <YAxis domain={['dataMin - 0.05', 'dataMax + 0.05']} hide />
        <Tooltip
          contentStyle={{
            background: '#0a0a0a',
            border: '1px solid #1a1a1a',
            borderRadius: '6px',
            fontSize: '11px',
            color: '#fafafa'
          }}
          formatter={(val: number) => [priceToPercent(val), '']}
          labelFormatter={() => ''}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

export default OddsSparkline
