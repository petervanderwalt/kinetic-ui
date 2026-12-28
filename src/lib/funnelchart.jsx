import React from 'react'
import { cx } from './motion.js'

export const FUNNEL_STAGES = [
  { label: 'Visits', value: 12400 },
  { label: 'Signups', value: 3200 },
  { label: 'Active', value: 1480 },
  { label: 'Paid', value: 412 },
]

export function FunnelChart({ stages = FUNNEL_STAGES, height = 160, className }) {
  const max = stages[0].value || 1
  return (
    <div className={cx('k-funnel', className)}>
      {stages.map((s, i) => {
        const w = (s.value / max) * 100
        const next = stages[i + 1]?.value ?? s.value
        const drop = i < stages.length - 1 ? Math.round((1 - next / s.value) * 100) : 0
        return (
          <div key={s.label} className="k-funnel__stage">
            <div className="k-funnel__bar" style={{ width: `${w}%` }}>
              <span className="k-funnel__label">{s.label}</span>
              <span className="k-funnel__val mono">{s.value.toLocaleString()}</span>
            </div>
            {i < stages.length - 1 && (
              <span className="k-funnel__drop mono">-{drop}%</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
