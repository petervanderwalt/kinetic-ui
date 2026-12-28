import React, { useState } from 'react'
import { cx } from './motion.js'

export const CONFETTI_COLORS = ['#4f46e5', '#c9f24b', '#d14343', '#16875a', '#f2a93b']

export function ConfettiBurst({ colors = CONFETTI_COLORS, count = 32, className }) {
  const [burst, setBurst] = useState(0)
  const particles = Array.from({ length: count }, (_, i) => i)
  return (
    <div className={cx('k-confetti', className)}>
      <button type="button" className="k-btn k-btn--solid" onClick={() => setBurst((b) => b + 1)}>
        Burst
      </button>
      <div className="k-confetti__stage" key={burst} aria-hidden="true">
        {particles.map((i) => (
          <i key={i} style={{ '--i': i, '--c': colors[i % colors.length] }} />
        ))}
      </div>
    </div>
  )
}
