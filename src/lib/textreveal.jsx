import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'

export const REVEAL_TEXT = 'Motion makes it feel alive'

export function TextReveal({ text = REVEAL_TEXT, className }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setShown(true) }),
      { threshold: 0.3 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <span ref={ref} className={cx('k-revealtext', className)} data-shown={shown || undefined}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="k-revealtext__word" style={{ '--i': i }}>
          {w}&nbsp;
        </span>
      ))}
    </span>
  )
}
