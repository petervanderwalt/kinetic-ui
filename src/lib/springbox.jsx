import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'

export function SpringBox({ className }) {
  const container = useRef(null)
  const pos = useRef({ x: 0, y: 0 })
  const vel = useRef({ x: 0, y: 0 })
  const target = useRef({ x: 0, y: 0 })
  const [render, setRender] = useState({ x: 0, y: 0 })
  useEffect(() => {
    const el = container.current
    if (!el) return
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      target.current = { x: e.clientX - r.left - 14, y: e.clientY - r.top - 14 }
    }
    const onLeave = () => {
      target.current = { x: el.clientWidth / 2 - 14, y: el.clientHeight / 2 - 14 }
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    onLeave()
    let raf
    const loop = () => {
      const k = 0.1, d = 0.78
      vel.current.x = (vel.current.x + (target.current.x - pos.current.x) * k) * d
      vel.current.y = (vel.current.y + (target.current.y - pos.current.y) * k) * d
      pos.current.x += vel.current.x
      pos.current.y += vel.current.y
      setRender({ x: pos.current.x, y: pos.current.y })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return (
    <div ref={container} className={cx('k-springbox', className)}>
      <div className="k-springbox__dot" style={{ transform: `translate(${render.x}px, ${render.y}px)` }} />
    </div>
  )
}
