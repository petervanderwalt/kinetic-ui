import React, { useEffect, useState } from 'react'
import { cx } from './motion.js'

export const TYPEWRITER_TEXT = 'Typing out loud...'

export function Typewriter({ text = TYPEWRITER_TEXT, speed = 60, className }) {
  const [out, setOut] = useState('')
  useEffect(() => {
    let i = 0
    const id = setInterval(() => {
      i += 1
      setOut(text.slice(0, i))
      if (i >= text.length) clearInterval(id)
    }, speed)
    return () => clearInterval(id)
  }, [text, speed])
  return (
    <span className={cx('k-type', className)}>
      {out}
      <i className="k-type__caret" />
    </span>
  )
}
