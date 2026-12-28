import React from 'react'
import { cx } from './motion.js'

export function Orbit({ count = 6, className }) {
  const items = Array.from({ length: count }, (_, i) => i)
  return (
    <div className={cx('k-orbit', className)} aria-hidden="true">
      <div className="k-orbit__core" />
      {items.map((i) => (
        <span key={i} className="k-orbit__dot" style={{ '--i': i, '--n': count }} />
      ))}
    </div>
  )
}
