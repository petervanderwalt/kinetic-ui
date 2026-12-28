import React, { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Close } from './icons.jsx'

export const LADDER_RUNGS = [
  { id: 'r1', contacts: [{ type: 'NO', on: true }, { type: 'NC', on: true }], coil: 'Q1' },
  { id: 'r2', contacts: [{ type: 'NO', on: false }], coil: 'Q2' },
]

const uid = (n) => `r${n + 1}`

export function LadderLogic({ initial = LADDER_RUNGS, className }) {
  const [rungs, setRungs] = useState(() => initial.map((r, i) => ({ ...r, id: r.id || uid(i) })))
  const [power, setPower] = useState(true)
  const [log, setLog] = useState('')

  const energized = (rung) => power && rung.contacts.every((c) => (c.type === 'NO' ? c.on : !c.on))

  const toggle = (ri, ci) =>
    setRungs((list) =>
      list.map((r, i) =>
        i === ri
          ? { ...r, contacts: r.contacts.map((c, j) => (j === ci ? { ...c, on: !c.on } : c)) }
          : r,
      ),
    )

  const addRung = () =>
    setRungs((list) => [...list, { id: uid(list.length), contacts: [{ type: 'NO', on: false }], coil: `Q${list.length + 1}` }])

  const removeRung = (i) => setRungs((list) => list.filter((_, idx) => idx !== i))

  const reset = () => {
    setRungs(initial.map((r, i) => ({ ...r, id: r.id || uid(i) })))
    setPower(true)
    setLog('reset')
  }

  useEffect(() => {
    const on = rungs.filter(energized).length
    setLog(`${on} of ${rungs.length} rungs live`)
  }, [rungs, power])

  return (
    <div className={cx('k-ladder', className)}>
      <div className="k-ladder__toolbar">
        <button type="button" className="k-ladder__btn" onClick={() => setPower((p) => !p)} data-on={power || undefined}>
          Power: {power ? 'ON' : 'OFF'}
        </button>
        <button type="button" className="k-ladder__btn" onClick={addRung}>+ Rung</button>
        <button type="button" className="k-ladder__btn" onClick={reset}>Reset</button>
        <span className="k-ladder__status mono" role="status" aria-live="polite">{log}</span>
      </div>
      <div className="k-ladder__canvas">
        {rungs.map((r, ri) => {
          const live = energized(r)
          return (
            <div key={r.id} className="k-ladder__rung" data-live={live || undefined}>
              <div className="k-ladder__rail" />
              <div className="k-ladder__contacts">
                {r.contacts.map((c, ci) => (
                  <button
                    key={ci}
                    type="button"
                    className="k-ladder__contact"
                    data-type={c.type}
                    data-on={c.on || undefined}
                    data-live={live || undefined}
                    onClick={() => toggle(ri, ci)}
                    aria-pressed={c.on}
                    aria-label={`${c.type} contact ${c.on ? 'closed' : 'open'}`}
                  >
                    {c.type}
                  </button>
                ))}
              </div>
              <div className="k-ladder__coil" data-live={live || undefined}>{r.coil}</div>
              <button type="button" className="k-ladder__kill" onClick={() => removeRung(ri)} aria-label={`Remove rung ${r.coil}`}>
                <Close width={9} height={9} />
              </button>
              <div className="k-ladder__rail" />
            </div>
          )
        })}
      </div>
      <span className="k-ladder__hint">click a contact to toggle it · NO closes when on, NC opens when on</span>
    </div>
  )
}