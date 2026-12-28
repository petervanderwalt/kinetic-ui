import React, { useState } from 'react'
import { cx } from './motion.js'

export const LADDER_RUNGS = [
  { contacts: ['NO', 'NC'], coil: 'Q1' },
  { contacts: ['NO'], coil: 'Q2' },
]

export function LadderLogic({ rungs = LADDER_RUNGS, className }) {
  const [power, setPower] = useState(true)
  return (
    <div className={cx('k-ladder', className)}>
      {rungs.map((r, i) => (
        <div key={i} className="k-ladder__rung">
          <div className="k-ladder__rail" />
          <div className="k-ladder__contacts">
            {r.contacts.map((c, j) => (
              <span key={j} className="k-ladder__contact" data-type={c}>{c}</span>
            ))}
          </div>
          <div className="k-ladder__coil">{r.coil}</div>
          <div className="k-ladder__rail" />
        </div>
      ))}
      <button type="button" className="k-ladder__toggle" onClick={() => setPower((p) => !p)}>
        Power: {power ? 'ON' : 'OFF'}
      </button>
    </div>
  )
}
