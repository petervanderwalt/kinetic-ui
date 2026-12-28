import React, { useState } from 'react'
import { cx } from './motion.js'

export const SM_STATES = ['Idle', 'Running', 'Done']
export const SM_TRANSITIONS = { Idle: 'Running', Running: 'Done', Done: 'Idle' }

export function StateMachine({ states = SM_STATES, transitions = SM_TRANSITIONS, className }) {
  const [state, setState] = useState(states[0])
  const next = () => setState(transitions[state] || states[0])
  return (
    <div className={cx('k-sm', className)}>
      <div className="k-sm__states">
        {states.map((s) => (
          <span key={s} className="k-sm__state" data-active={s === state || undefined}>{s}</span>
        ))}
      </div>
      <button type="button" className="k-sm__btn" onClick={next}>Next state</button>
    </div>
  )
}
