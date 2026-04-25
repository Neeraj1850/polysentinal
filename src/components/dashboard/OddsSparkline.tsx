import type { TooltipProps } from 'recharts'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import type { PricePoint } from '../../types/market'

interface OddsSparklineProps {
  data: PricePoint[]
}

function SparklineTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-zinc-800 bg-surface px-2 py-1 text-xs text-white">
      {Math.round(Number(payload[0]?.value ?? 0) * 100)}%
    </div>
  )
}

function OddsSparkline({ data }: OddsSparklineProps) {
  return (
    <div className="h-20 w-full">
      <ResponsiveContainer height="100%" width="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="#1a1a1a" strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" hide />
          <YAxis domain={[0, 1]} hide />
          <Tooltip content={<SparklineTooltip />} />
          <Line dataKey="price" dot={false} isAnimationActive={false} stroke="#ffffff" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default OddsSparkline
