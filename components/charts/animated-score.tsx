'use client'

import { useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface AnimatedScoreProps {
  value: number
  maxValue?: number
  label?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function AnimatedScore({
  value,
  maxValue = 100,
  label,
  size = 'lg',
  className,
}: AnimatedScoreProps) {
  const [displayValue, setDisplayValue] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isVisible) return

    let start = 0
    const duration = 1500
    const startTime = performance.now()

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      start = Math.round(eased * value)
      setDisplayValue(start)

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    requestAnimationFrame(animate)
  }, [isVisible, value])

  const percentage = (displayValue / maxValue) * 100
  const circumference = 2 * Math.PI * 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  const sizes = {
    sm: { container: 'w-24 h-24', text: 'text-2xl', label: 'text-xs', stroke: 6 },
    md: { container: 'w-36 h-36', text: 'text-4xl', label: 'text-sm', stroke: 7 },
    lg: { container: 'w-48 h-48', text: 'text-5xl', label: 'text-base', stroke: 8 },
  }

  const s = sizes[size]

  const getColor = (level: number) => {
    if (level >= 80) return { stroke: '#22c55e', glow: 'drop-shadow(0 0 12px rgba(34, 197, 94, 0.4))' }
    if (level >= 60) return { stroke: '#6366f1', glow: 'drop-shadow(0 0 12px rgba(99, 102, 241, 0.4))' }
    if (level >= 40) return { stroke: '#eab308', glow: 'drop-shadow(0 0 12px rgba(234, 179, 8, 0.4))' }
    return { stroke: '#f97316', glow: 'drop-shadow(0 0 12px rgba(249, 115, 22, 0.4))' }
  }

  const color = getColor(displayValue)

  return (
    <div ref={ref} className={cn('flex flex-col items-center gap-2', className)}>
      <div className={cn('relative', s.container)}>
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" style={{ filter: color.glow }}>
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth={s.stroke}
            className="text-slate-200 dark:text-slate-700"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={color.stroke}
            strokeWidth={s.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-100"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-bold tabular-nums', s.text)}>
            {displayValue}
          </span>
          {label && (
            <span className={cn('text-muted-foreground', s.label)}>{label}</span>
          )}
        </div>
      </div>
    </div>
  )
}
