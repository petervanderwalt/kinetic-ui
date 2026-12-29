import React from 'react'
import { cx } from './motion.js'

export function Grid({ cols = 3, gap = 8, children, className }) {
  return (
    <div className={cx('k-grid', className)} style={{ '--cols': cols, '--gap': `${gap}px` }}>
      {children}
    </div>
  )
}
