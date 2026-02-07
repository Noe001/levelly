'use client'

import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'

interface Assessment {
  id: string
  overall_level: number
  created_at: string
}

interface LevelTrendChartProps {
  assessments: Assessment[]
}

export function LevelTrendChart({ assessments }: LevelTrendChartProps) {
  if (assessments.length < 2) return null

  const data = [...assessments]
    .reverse()
    .map((a) => ({
      date: format(new Date(a.created_at), 'M/d', { locale: ja }),
      level: a.overall_level,
      fullDate: format(new Date(a.created_at), 'yyyy年M月d日', { locale: ja }),
    }))

  return (
    <div className="w-full h-[250px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <defs>
            <linearGradient id="levelGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(234, 89%, 56%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(234, 89%, 56%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.3} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
            tickCount={6}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '0.75rem',
              fontSize: '0.875rem',
            }}
            formatter={(value?: number) => [`Lv.${value ?? 0}`, 'レベル']}
            labelFormatter={(_, payload) => {
              if (payload?.[0]?.payload?.fullDate) return payload[0].payload.fullDate
              return ''
            }}
          />
          <Area
            type="monotone"
            dataKey="level"
            stroke="hsl(234, 89%, 56%)"
            strokeWidth={3}
            fill="url(#levelGradient)"
            dot={{ r: 5, fill: 'hsl(234, 89%, 56%)', strokeWidth: 2, stroke: 'white' }}
            activeDot={{ r: 7, stroke: 'hsl(234, 89%, 56%)', strokeWidth: 2, fill: 'white' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
