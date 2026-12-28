import React from 'react'
import { cx } from './motion.js'

export function ProgressRing({ value = 72, size = 92, className }) {
  const r = (size - 10) / 2
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - Math.max(0, Math.min(100, value)) / 100)
  return (
    <div className={cx('k-ring', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="k-ring__track" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="k-ring__fill"
          style={{ strokeDasharray: circ, strokeDashoffset: offset }}
        />
      </svg>
      <span className="k-ring__label">{value}%</span>
    </div>
  )
}
