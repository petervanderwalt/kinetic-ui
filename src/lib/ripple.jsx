import React, { useRef, useState } from 'react'
import { cx } from './motion.js'

export function RippleCard({ children, className }) {
  const ref = useRef(null)
  const [ripples, setRipples] = useState([])
  const onDown = (e) => {
    const r = ref.current.getBoundingClientRect()
    const id = Date.now() + Math.random()
    setRipples((rs) => [...rs, { id, x: e.clientX - r.left, y: e.clientY - r.top }])
    setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== id)), 620)
  }
  return (
    <div ref={ref} className={cx('k-ripple', className)} onPointerDown={onDown}>
      {children || <span className="muted">Click anywhere</span>}
      {ripples.map((r) => (
        <span key={r.id} className="k-ripple__wave" style={{ left: r.x, top: r.y }} />
      ))}
    </div>
  )
}
