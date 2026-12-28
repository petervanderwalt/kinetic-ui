import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'

export const PARALLAX_LAYERS = [
  { depth: 0.12, label: 'Back' },
  { depth: 0.32, label: 'Mid' },
  { depth: 0.62, label: 'Front' },
]

export function ParallaxScene({ layers = PARALLAX_LAYERS, className }) {
  const ref = useRef(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      setPos({
        x: (e.clientX - (r.left + r.width / 2)) / r.width,
        y: (e.clientY - (r.top + r.height / 2)) / r.height,
      })
    }
    const onLeave = () => setPos({ x: 0, y: 0 })
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return (
    <div ref={ref} className={cx('k-parallax', className)}>
      {layers.map((l, i) => (
        <div
          key={i}
          className="k-parallax__layer"
          style={{ transform: `translate(${pos.x * l.depth * 50}px, ${pos.y * l.depth * 50}px)` }}
        >
          <span>{l.label}</span>
        </div>
      ))}
    </div>
  )
}
