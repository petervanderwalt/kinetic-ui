import React, { useState } from 'react'
import { cx } from './motion.js'

export const CAROUSEL_ITEMS = ['One', 'Two', 'Three', 'Four']

export function Carousel3D({ items = CAROUSEL_ITEMS, className }) {
  const [i, setI] = useState(0)
  const n = items.length
  const step = (d) => setI((v) => (v + d + n) % n)
  return (
    <div className={cx('k-carousel3d', className)}>
      <div className="k-carousel3d__stage" style={{ '--i': i, '--n': n }}>
        {items.map((it, idx) => (
          <div key={it} className="k-carousel3d__card" style={{ '--idx': idx }}>
            {it}
          </div>
        ))}
      </div>
      <div className="k-carousel3d__controls">
        <button type="button" onClick={() => step(-1)}>Prev</button>
        <button type="button" onClick={() => step(1)}>Next</button>
      </div>
    </div>
  )
}
