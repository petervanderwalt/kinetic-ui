import React from 'react'
import { cx } from './motion.js'

export function Spacer({ size = 16, axis = 'vertical', className }) {
  const style = axis === 'horizontal' ? { width: size, height: 1 } : { height: size, width: 1 }
  return <div className={cx('k-spacer', className)} style={style} aria-hidden="true" />
}
