import React from 'react'
import { cx } from './motion.js'

export function Divider({ label, className }) {
  return (
    <div className={cx('k-divider', className)}>
      {label ? <span className="k-divider__label">{label}</span> : null}
    </div>
  )
}
