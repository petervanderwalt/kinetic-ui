import React from 'react'
import { cx } from './motion.js'

export const GLITCH_TEXT = 'Glitch'

export function GlitchText({ text = GLITCH_TEXT, className }) {
  return (
    <span className={cx('k-glitch', className)} data-text={text}>
      {text}
    </span>
  )
}
