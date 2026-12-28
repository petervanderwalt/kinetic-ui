import React from 'react'
import { cx } from './motion.js'

export function BorderBeam({ className }) {
  return (
    <div className={cx('k-beam', className)}>
      <span className="k-beam__inner">Beam</span>
    </div>
  )
}
