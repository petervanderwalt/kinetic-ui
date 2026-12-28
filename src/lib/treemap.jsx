import React from 'react'
import { cx } from './motion.js'

export const TREEMAP_DATA = [
  { label: 'Core', value: 42 },
  { label: 'Charts', value: 28 },
  { label: 'Boards', value: 18 },
  { label: 'Numbers', value: 12 },
  { label: 'Dev', value: 9 },
  { label: 'Forms', value: 7 },
]

export function Treemap({ data = TREEMAP_DATA, className }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  // simple squarified-ish: slice by value, alternate orientation
  const items = data.map((d, i) => ({ ...d, i, frac: d.value / total }))
  return (
    <div className={cx('k-treemap', className)}>
      {items.map((d) => (
        <div
          key={d.label}
          className="k-treemap__cell"
          style={{ flex: d.value, background: `hsl(${(d.i * 47 + 220) % 360}, 55%, ${70 - d.i * 4}%)` }}
        >
          <span className="k-treemap__label">{d.label}</span>
          <span className="k-treemap__val mono">{d.value}</span>
        </div>
      ))}
    </div>
  )
}
