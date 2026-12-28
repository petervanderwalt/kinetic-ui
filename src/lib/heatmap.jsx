import React, { useMemo } from 'react'
import { cx } from './motion.js'

export function HeatmapGrid({
  rows = 8,
  cols = 12,
  seed = 9,
  className,
}) {
  const cells = useMemo(() => {
    const out = []
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const v = ((r * 13 + c * 7 + seed * 11) % 23) / 22
        out.push({ r, c, v })
      }
    }
    return out
  }, [rows, cols, seed])

  const level = (v) => (v < 0.2 ? 0 : v < 0.4 ? 1 : v < 0.6 ? 2 : v < 0.8 ? 3 : 4)

  return (
    <div className={cx('k-heatmap', className)} style={{ '--cols': cols }}>
      {cells.map((cell) => (
        <span
          key={`${cell.r}-${cell.c}`}
          className="k-heatmap__cell"
          data-level={level(cell.v) || undefined}
          title={`${Math.round(cell.v * 100)}%`}
        />
      ))}
    </div>
  )
}
