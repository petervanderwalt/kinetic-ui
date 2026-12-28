import React, { useEffect, useState } from 'react'
import { cx } from './motion.js'

export function NumberTicker({ value = 1280, duration = 1200, className }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const start = performance.now()
    let raf
    const loop = (t) => {
      const p = Math.min(1, (t - start) / duration)
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return <span className={cx('k-numberticker', className)}>{n.toLocaleString()}</span>
}
