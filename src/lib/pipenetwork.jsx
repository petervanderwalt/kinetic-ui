import React, { useState } from 'react'
import { cx } from './motion.js'

export function PipeNetwork({ className }) {
  const [open, setOpen] = useState(true)
  return (
    <div className={cx('k-pipes', className)}>
      <div className="k-pipes__diagram" aria-hidden="true">
        <span className="k-pipes__pipe k-pipes__pipe--h" />
        <span className="k-pipes__valve" data-open={open || undefined} onClick={() => setOpen((v) => !v)} />
        <span className="k-pipes__pipe k-pipes__pipe--h" />
      </div>
      <span className="k-pipes__label">Valve: {open ? 'Open' : 'Closed'}</span>
    </div>
  )
}
