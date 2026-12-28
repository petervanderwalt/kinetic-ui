import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'

export function ScrollReveal({ children, className, threshold = 0.15 }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setShown(true)
        })
      },
      { threshold }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return (
    <div ref={ref} className={cx('k-reveal', className)} data-shown={shown || undefined}>
      {children}
    </div>
  )
}

export function TiltCard({ children, max = 8, className }) {
  const ref = useRef(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2
    setTilt({ x: y * -max, y: x * max })
  }
  const onLeave = () => setTilt({ x: 0, y: 0 })
  return (
    <div
      ref={ref}
      className={cx('k-tilt', className)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
    >
      {children}
    </div>
  )
}

export function MagneticButton({ children, strength = 0.35, className, 'aria-label': ariaLabel, ...rest }) {
  const label = ariaLabel || (typeof children === 'string' ? children : 'Button')
  const ref = useRef(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    setPos({ x: (e.clientX - (r.left + r.width / 2)) * strength, y: (e.clientY - (r.top + r.height / 2)) * strength })
  }
  const onLeave = () => setPos({ x: 0, y: 0 })
  return (
    <button
      ref={ref}
      type="button"
      className={cx('k-magnet', className)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      aria-label={label}
      style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
      {...rest}
    >
      {children}
    </button>
  )
}

export const FLIP_ITEMS = ['Build', 'Test', 'Deploy', 'Review']

export function FlipList({ items = FLIP_ITEMS, className }) {
  const [list, setList] = useState(items)
  const move = (i, dir) => {
    const next = [...list]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    setList(next)
  }
  return (
    <div className={cx('k-flip', className)}>
      {list.map((it, i) => (
        <div key={it} className="k-flip__item">
          <span>{it}</span>
          <span className="k-flip__btns">
            <button type="button" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
            <button type="button" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
          </span>
        </div>
      ))}
    </div>
  )
}
