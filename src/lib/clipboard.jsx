import React, { useState } from 'react'
import { cx } from './motion.js'
import { Copy, Check } from './icons.jsx'

export function useClipboard() {
  const [done, setDone] = useState(false)
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {}
    setDone(true)
    setTimeout(() => setDone(false), 1200)
  }
  return { copy, done }
}

export function ClipboardButton({ value = '', label = 'Copy', className }) {
  const { copy, done } = useClipboard()
  return (
    <button type="button" className={cx('k-clipbtn', className)} onClick={() => copy(value)}>
      {done ? <Check width={12} height={12} /> : <Copy width={12} height={12} />}
      {done ? 'copied' : label}
    </button>
  )
}
