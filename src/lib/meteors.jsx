import React from 'react'
import { cx } from './motion.js'

export function Meteors({ count = 12, className }) {
  const items = Array.from({ length: count }, (_, i) => i)
  return (
    <div className={cx('k-meteors', className)} aria-hidden="true">
      {items.map((i) => (
        <span key={i} style={{ '--i': i }} />
      ))}
    </div>
  )
}
