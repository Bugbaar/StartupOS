import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: React.ReactNode
  color?: string
  prefix?: string
  suffix?: string
}

export default function StatCard({ label, value, change, changeLabel, icon, color = 'var(--primary)', prefix, suffix }: StatCardProps) {
  const isPositive = change !== undefined && change >= 0

  return (
    <div className="stat-card card-hover">
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}18`, color }}
        >
          {icon}
        </div>
        {change !== undefined && (
          <div
            className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full"
            style={{
              color: isPositive ? 'var(--success)' : 'var(--error)',
              background: isPositive ? 'var(--success-bg)' : 'var(--error-bg)',
            }}
          >
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className="mt-2">
        <div className="text-2xl font-bold font-display" style={{ color: 'var(--text)' }}>
          {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
        </div>
        <div className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{label}</div>
        {changeLabel && (
          <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{changeLabel}</div>
        )}
      </div>
    </div>
  )
}
