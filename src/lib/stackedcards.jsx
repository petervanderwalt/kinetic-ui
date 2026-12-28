import React, { useState } from 'react'
import { cx } from './motion.js'

export const STACKED_CARDS = ['One', 'Two', 'Three']

export function StackedCards({ cards = STACKED_CARDS, className }) {
  const [i, setI] = useState(0)
  const next = () => setI((v) => (v + 1) % cards.length)
  return (
    <div className={cx('k-stackcards', className)}>
      {cards.map((c, idx) => {
        const pos = (idx - i + cards.length) % cards.length
        return (
          <div
            key={c}
            className="k-stackcards__card"
            style={{
              transform: `translateY(${pos * 8}px) scale(${1 - pos * 0.04})`,
              zIndex: cards.length - pos,
              opacity: pos < 3 ? 1 : 0,
            }}
            onClick={pos === 0 ? next : undefined}
          >
            {c}
          </div>
        )
      })}
    </div>
  )
}
