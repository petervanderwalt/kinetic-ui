import React from 'react'
import { cx } from './motion.js'

export function AudioBars({ count = 16, className }) {
  const items = Array.from({ length: count }, (_, i) => i)
  return (
    <div className={cx('k-audiobars', className)} aria-hidden="true">
      {items.map((i) => (
        <span key={i} style={{ '--i': i, '--n': count }} />
      ))}
    </div>
  )
}
