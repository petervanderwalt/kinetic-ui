import React from 'react'
import { cx } from './motion.js'

export function Breadboard({ rows = 5, cols = 10, className }) {
  const cells = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ r, c })
  return (
    <div className={cx('k-bread', className)}>
      <div className="k-bread__grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {cells.map((cell) => (
          <span key={`${cell.r}-${cell.c}`} className="k-bread__hole" />
        ))}
      </div>
    </div>
  )
}
