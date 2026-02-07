'use client'

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

interface SkillData {
  name: string
  level: number
  fullMark: number
}

interface SkillRadarChartProps {
  technicalSkills: { name: string; level: number; description: string }[]
  softSkills: { name: string; level: number; description: string }[]
  knowledgeAreas: { name: string; level: number; description: string }[]
}

export function SkillRadarChart({ technicalSkills, softSkills, knowledgeAreas }: SkillRadarChartProps) {
  const allSkills: SkillData[] = [
    ...technicalSkills.slice(0, 3).map((s) => ({ name: s.name, level: s.level, fullMark: 100 })),
    ...softSkills.slice(0, 3).map((s) => ({ name: s.name, level: s.level, fullMark: 100 })),
    ...knowledgeAreas.slice(0, 3).map((s) => ({ name: s.name, level: s.level, fullMark: 100 })),
  ]

  if (allSkills.length < 3) return null

  return (
    <div className="w-full h-[350px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={allSkills}>
          <PolarGrid
            stroke="hsl(var(--border))"
            strokeOpacity={0.3}
          />
          <PolarAngleAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
            tickCount={5}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '0.75rem',
              fontSize: '0.875rem',
            }}
            formatter={(value?: number) => [`${value ?? 0}/100`, 'レベル']}
          />
          <Radar
            name="スキル"
            dataKey="level"
            stroke="hsl(234, 89%, 56%)"
            fill="hsl(234, 89%, 56%)"
            fillOpacity={0.2}
            strokeWidth={2}
            dot={{ r: 4, fill: 'hsl(234, 89%, 56%)' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
