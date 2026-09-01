import React from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  icon?: React.ReactNode
  children?: React.ReactNode
  iconColor?: string
}

export default function PageHeader({ title, subtitle, icon, children, iconColor = 'var(--primary)' }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div className="flex items-center gap-3">
        {icon && (
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: `${iconColor}18`, color: iconColor }}
          >
            {icon}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--text)' }}>{title}</h1>
          {subtitle && <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>}
        </div>
      </div>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </div>
  )
}
