import React from 'react'
import { cx } from './motion.js'

export function PrintView({ title = 'Report', children, className }) {
  const print = () => window.print()
  return (
    <div className={cx('k-print', className)}>
      <div className="k-print__bar">
        <span className="k-print__title">{title}</span>
        <button type="button" className="k-print__btn" onClick={print}>
          Print
        </button>
      </div>
      <div className="k-print__body">{children}</div>
    </div>
  )
}
