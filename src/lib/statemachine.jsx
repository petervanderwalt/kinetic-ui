import React, { useState } from 'react'
import { cx } from './motion.js'

export const SM_STATES = ['Idle', 'Running', 'Paused', 'Done', 'Error']
export const SM_TRANSITIONS = {
  Idle: ['Running'],
  Running: ['Paused', 'Done', 'Error'],
  Paused: ['Running', 'Idle'],
  Done: ['Idle'],
  Error: ['Idle'],
}

export function StateMachine({ states = SM_STATES, transitions = SM_TRANSITIONS, className }) {
  const [state, setState] = useState(states[0])
  const [history, setHistory] = useState([states[0]])
  const go = (next) => {
    if (!transitions[state]?.includes(next)) return
    setState(next)
    setHistory((h) => [...h.slice(-6), next])
  }
  const reset = () => { setState(states[0]); setHistory([states[0]]) }
  return (
    <div className={cx('k-sm', className)}>
      <div className="k-sm__states">
        {states.map((s) => (
          <button
            key={s}
            type="button"
            className="k-sm__state"
            data-active={s === state || undefined}
            data-reachable={transitions[state]?.includes(s) || undefined}
            onClick={() => go(s)}
            disabled={!transitions[state]?.includes(s) && s !== state}
            aria-pressed={s === state}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="k-sm__transitions">
        <span className="k-sm__label">From {state}:</span>
        {(transitions[state] || []).map((t) => (
          <button key={t} type="button" className="k-sm__tbtn" onClick={() => go(t)}>{t}</button>
        ))}
      </div>
      <div className="k-sm__history">
        <span className="k-sm__label">History:</span>
        <span className="mono">{history.join(' → ')}</span>
      </div>
      <button type="button" className="k-sm__btn" onClick={reset}>Reset</button>
    </div>
  )
}