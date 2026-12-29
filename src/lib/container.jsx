import React from 'react'
import { cx } from './motion.js'

export function Container({ width = 320, children, className }) {
  return (
    <div className={cx('k-container', className)} style={{ maxWidth: `${width}px` }}>
      {children}
    </div>
  )
}