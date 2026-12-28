import React from 'react'
import { cx } from './motion.js'

export const WAVE_TEXT = 'Kinetic'

export function WaveText({ text = WAVE_TEXT, className }) {
  return (
    <span className={cx('k-wave', className)} aria-label={text}>
      {text.split('').map((c, i) => (
        <span key={i} style={{ '--i': i }}>{c === ' ' ? '\u00A0' : c}</span>
      ))}
    </span>
  )
}
