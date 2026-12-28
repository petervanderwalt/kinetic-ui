import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'

export function CursorTrail({ count = 12, className }) {
  const [pts, setPts] = useState(() => Array.from({ length: count }, () => ({ x: 0, y: 0 })))
  const target = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e) => { target.current = { x: e.clientX, y: e.clientY } }
    window.addEventListener('pointermove', onMove)
    let raf
    const loop = () => {
      setPts((prev) => {
        const next = [...prev]
        next[0] = { ...target.current }
        for (let i = 1; i < next.length; i++) {
          next[i] = {
            x: next[i].x + (next[i - 1].x - next[i].x) * 0.25,
            y: next[i].y + (next[i - 1].y - next[i].y) * 0.25,
          }
        }
        return next
      })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove) }
  }, [count])
  return (
    <div className={cx('k-trail', className)} aria-hidden="true">
      {pts.map((p, i) => (
        <span key={i} style={{ transform: `translate(${p.x}px, ${p.y}px)`, opacity: 1 - i / pts.length, width: 8 - i * 0.4, height: 8 - i * 0.4 }} />
      ))}
    </div>
  )
}
