import React from 'react'
import { cx } from './motion.js'

export const SHIMMER_TEXT = 'Shimmer'

export function Shimmer({ text = SHIMMER_TEXT, className }) {
  return <span className={cx('k-shimmer', className)}>{text}</span>
}
