import React from 'react'
import { cx } from './motion.js'

export function FlipCard3D({ front = 'Front', back = 'Back', className }) {
  return (
    <div className={cx('k-flip3d', className)}>
      <div className="k-flip3d__inner">
        <div className="k-flip3d__face k-flip3d__front">{front}</div>
        <div className="k-flip3d__face k-flip3d__back">{back}</div>
      </div>
    </div>
  )
}
