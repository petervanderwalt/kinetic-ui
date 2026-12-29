import React from 'react'
import { cx } from './motion.js'

export function Stack({ gap = 8, align = 'stretch', children, className }) {
  return (
    <div className={cx('k-stack', className)} style={{ '--gap': `${gap}px`, alignItems: align }}>
      {children}
    </div>
  )
}
