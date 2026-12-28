import React, { useState } from 'react'
import { cx } from './motion.js'

export function ElasticToggle({ className }) {
  const [on, setOn] = useState(false)
  return (
    <button
      type="button"
      className={cx('k-elastic', className)}
      data-on={on || undefined}
      onClick={() => setOn((v) => !v)}
      aria-pressed={on}
      aria-label="Toggle"
    >
      <span className="k-elastic__knob" />
    </button>
  )
}
