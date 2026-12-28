import React from 'react'
import { cx } from './motion.js'

export const NEON_TEXT = 'Neon'

export function NeonText({ text = NEON_TEXT, className }) {
  return <span className={cx('k-neon', className)}>{text}</span>
}
