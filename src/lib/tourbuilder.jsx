import React, { useState } from 'react'
import { cx } from './motion.js'

export const TOUR_BUILDER_STEPS = ['Welcome', 'Pick palette', 'Done']

export function TourBuilder({ steps = TOUR_BUILDER_STEPS, className }) {
  const [list, setList] = useState(steps)
  const [draft, setDraft] = useState('')
  const add = () => {
    if (!draft.trim()) return
    setList((l) => [...l, draft.trim()])
    setDraft('')
  }
  const remove = (i) => setList((l) => l.filter((_, idx) => idx !== i))
  return (
    <div className={cx('k-tourbuilder', className)}>
      <div className="k-tourbuilder__list">
        {list.map((s, i) => (
          <div key={i} className="k-tourbuilder__step">
            <span>{i + 1}. {s}</span>
            <button type="button" onClick={() => remove(i)} aria-label="Remove">✕</button>
          </div>
        ))}
      </div>
      <div className="k-tourbuilder__add">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="New step" />
        <button type="button" onClick={add}>Add</button>
      </div>
    </div>
  )
}
