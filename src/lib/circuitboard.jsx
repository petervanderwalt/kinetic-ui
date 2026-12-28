import React from 'react'
import { cx } from './motion.js'

export function CircuitBoard({ className }) {
  return (
    <div className={cx('k-circuit', className)} aria-hidden="true">
      <svg viewBox="0 0 200 120" className="k-circuit__svg">
        <path d="M10 60 H60 V30 H120 V90 H180" className="k-circuit__trace" />
        <path d="M60 60 V90 H100" className="k-circuit__trace" />
        <circle cx="10" cy="60" r="4" className="k-circuit__pad" />
        <circle cx="60" cy="60" r="4" className="k-circuit__pad" />
        <circle cx="120" cy="30" r="4" className="k-circuit__pad" />
        <circle cx="120" cy="90" r="4" className="k-circuit__pad" />
        <circle cx="180" cy="90" r="4" className="k-circuit__pad" />
        <rect x="92" y="82" width="16" height="16" className="k-circuit__chip" />
      </svg>
    </div>
  )
}
