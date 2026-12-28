import React from 'react'
import { cx } from './motion.js'

export const MARQUEE_ITEMS = ['Kinetic', 'Motion', 'Spring', 'Ripple', 'Morph', 'Wave']

export function Marquee({ items = MARQUEE_ITEMS, className }) {
  const row = items.join('  ·  ')
  return (
    <div className={cx('k-marquee', className)} aria-hidden="true">
      <div className="k-marquee__track">
        <span>{row}</span>
        <span>{row}</span>
      </div>
    </div>
  )
}
