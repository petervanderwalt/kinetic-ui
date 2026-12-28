import React, { useState } from 'react'
import { cx } from './motion.js'
import { Check, ChevronRight, Arrow } from './icons.jsx'

export const WIZARD_STEPS = [
  { title: 'Account', note: 'Name, email and password' },
  { title: 'Workspace', note: 'Team, region and plan' },
  { title: 'Integrations', note: 'Connect the tools you use' },
  { title: 'Review', note: 'Confirm and create' },
]

export function Wizard({ steps = WIZARD_STEPS, className }) {
  const [index, setIndex] = useState(0)
  const [done, setDone] = useState([])
  const last = steps.length - 1

  const go = (next) => {
    if (next < 0 || next > last) return
    setIndex(next)
    if (next > index && !done.includes(index)) setDone((d) => [...d, index])
  }

  return (
    <div className={cx('k-wizard', className)}>
      <ol className="k-wizard__steps">
        {steps.map((s, i) => {
          const state = i < index ? 'done' : i === index ? 'active' : 'todo'
          return (
            <li key={s.title} className="k-wizard__step" data-state={state}>
              <span className="k-wizard__dot">
                {state === 'done' ? <Check width={10} height={10} /> : i + 1}
              </span>
              <span className="k-wizard__meta">
                <span className="k-wizard__title">{s.title}</span>
                <span className="k-wizard__note">{s.note}</span>
              </span>
              {i < last && <span className="k-wizard__rail" aria-hidden="true" />}
            </li>
          )
        })}
      </ol>

      <div className="k-wizard__body">
        <div className="k-wizard__panel">
          <span className="k-label">Step {index + 1} of {steps.length}</span>
          <h3 className="k-wizard__heading">{steps[index].title}</h3>
          <p className="muted">{steps[index].note}</p>
          <div className="k-wizard__fields">
            <input className="k-input" placeholder="Value" aria-label="Value" />
            <input className="k-input" placeholder="Detail" aria-label="Detail" />
          </div>
        </div>

        <div className="k-wizard__foot">
          <button
            type="button"
            className="k-btn k-btn--ghost k-btn--sm"
            onClick={() => go(index - 1)}
            disabled={index === 0}
          >
            Back
          </button>
          <span className="mono muted">{done.length} done</span>
          <button
            type="button"
            className="k-btn k-btn--solid k-btn--sm"
            onClick={() => go(index + 1)}
          >
            {index === last ? 'Finish' : 'Next'}
            {index < last && <ChevronRight width={11} height={11} />}
          </button>
        </div>
      </div>
    </div>
  )
}