import React from 'react'
import { cx } from './motion.js'

export const RADIAL_DATA = [
  { label: 'Build', value: 82, color: 'var(--k-accent)' },
  { label: 'Test', value: 64, color: 'var(--k-lime)' },
  { label: 'Deploy', value: 45, color: 'var(--k-warn, #f59e0b)' },
  { label: 'Review', value: 91, color: 'var(--k-ok, #10b981)' },
]

export function RadialChart({ data = RADIAL_DATA, size = 140, className }) {
  const cx0 = size / 2
  const cy0 = size / 2
  const r = size / 2 - 12
  const stroke = 8
  const circ = 2 * Math.PI * r
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  let acc = 0
  return (
    <svg className={cx('k-radial', className)} width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx0} cy={cy0} r={r} fill="none" stroke="var(--k-line)" strokeWidth={stroke} />
      {data.map((d, i) => {
        const frac = d.value / total
        const len = circ * frac
        const off = circ * (1 - acc / total) - len
        acc += d.value
        return (
          <circle
            key={i}
            cx={cx0}
            cy={cy0}
            r={r}
            fill="none"
            stroke={d.color}
            strokeWidth={stroke}
            strokeDasharray={`${len} ${circ - len}`}
            strokeDashoffset={off}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx0} ${cy0})`}
          />
        )
      })}
      <text x={cx0} y={cy0} textAnchor="middle" className="k-radial__num">
        {Math.round((total / data.length))}
      </text>
      <text x={cx0} y={cy0 + 12} textAnchor="middle" className="k-radial__sub">
        avg
      </text>
    </svg>
  )
}
