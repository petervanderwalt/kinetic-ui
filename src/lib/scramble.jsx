import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'

export const SCRAMBLE_TEXT = 'Kinetic motion'

export function ScrambleText({ text = SCRAMBLE_TEXT, className }) {
  const [display, setDisplay] = useState(text)
  const timer = useRef(null)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const scramble = () => {
    let i = 0
    clearInterval(timer.current)
    timer.current = setInterval(() => {
      setDisplay(
        text
          .split('')
          .map((c, idx) =>
            idx < i ? c : c === ' ' ? ' ' : chars[Math.floor(Math.random() * chars.length)]
          )
          .join('')
      )
      i += 0.6
      if (i > text.length) {
        clearInterval(timer.current)
        setDisplay(text)
      }
    }, 32)
  }
  const reset = () => {
    clearInterval(timer.current)
    setDisplay(text)
  }
  useEffect(() => () => clearInterval(timer.current), [])
  return (
    <span
      className={cx('k-scramble', className)}
      onMouseEnter={scramble}
      onMouseLeave={reset}
    >
      {display}
    </span>
  )
}
