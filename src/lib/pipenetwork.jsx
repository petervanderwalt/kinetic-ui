import React, { useState } from 'react'
import { cx } from './motion.js'

export function PipeNetwork({ className }) {
  const [open, setOpen] = useState(true)
  const [flow, setFlow] = useState(true)
  return (
    <div className={cx('k-pipes', className)}>
      <div className="k-pipes__toolbar">
        <button type="button" className="k-pipes__btn" onClick={() => setOpen((v) => !v)} data-on={open || undefined}>
          Valve: {open ? 'Open' : 'Closed'}
        </button>
        <button type="button" className="k-pipes__btn" onClick={() => setFlow((v) => !v)} data-on={flow || undefined}>
          Flow: {flow ? 'On' : 'Off'}
        </button>
      </div>
      <div className="k-pipes__diagram" data-open={open || undefined} data-flow={flow && open || undefined}>
        <span className="k-pipes__pipe k-pipes__pipe--h" />
        <span className="k-pipes__valve" onClick={() => setOpen((v) => !v)} data-open={open || undefined} role="button" tabIndex={0} aria-label="Toggle valve" />
        <span className="k-pipes__pipe k-pipes__pipe--h" />
        <span className="k-pipes__pipe k-pipes__pipe--v" />
      </div>
      <span className="k-pipes__label">Pressure: {open && flow ? 'normal' : 'none'}</span>
    </div>
  )
}