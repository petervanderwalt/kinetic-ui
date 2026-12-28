import React from 'react'
import { cx } from './motion.js'

export const GRADIENT_TEXT = 'Gradient'

export function GradientText({ text = GRADIENT_TEXT, className }) {
  return <span className={cx('k-gradtext', className)}>{text}</span>
}
