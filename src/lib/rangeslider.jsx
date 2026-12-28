import React, { useRef, useState } from 'react'
import { cx } from './motion.js'

export const RANGE_DEFAULT = [24, 76]

export function RangeSlider({
  min = 0,
  max = 100,
  value,
  defaultValue = RANGE_DEFAULT,
  onChange,
  step = 1,
  className,
}) {
  const [vals, setVals] = useState(value || defaultValue)
  const track = useRef(null)
  const live = value || vals

  const update = (idx, clientX) => {
    if (!track.current) return
    const rect = track.current.getBoundingClientRect()
    const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    const raw = min + pct * (max - min)
    const snapped = Math.round(raw / step) * step
    const next = [...live]
    next[idx] = snapped
    if (idx === 0) next[0] = Math.min(next[0], next[1] - step)
    else next[1] = Math.max(next[1], next[0] + step)
    if (!value) setVals(next)
    onChange?.(next)
  }

  const start = (idx, e) => {
    e.preventDefault()
    const move = (ev) => update(idx, ev.clientX)
    const end = () => {
      document.removeEventListener('mousemove', move)
      document.removeEventListener('mouseup', end)
    }
    document.addEventListener('mousemove', move)
    document.addEventListener('mouseup', end)
  }

  const left = ((live[0] - min) / (max - min)) * 100
  const right = ((live[1] - min) / (max - min)) * 100

  return (
    <div className={cx('k-range', className)}>
      <div className="k-range__vals">
        <span className="mono">{live[0]}</span>
        <span className="mono">{live[1]}</span>
      </div>
      <div ref={track} className="k-range__track">
        <div className="k-range__fill" style={{ left: `${left}%`, width: `${right - left}%` }} />
        <button
          type="button"
          className="k-range__thumb"
          style={{ left: `${left}%` }}
          onMouseDown={(e) => start(0, e)}
          aria-label="Minimum"
        />
        <button
          type="button"
          className="k-range__thumb"
          style={{ left: `${right}%` }}
          onMouseDown={(e) => start(1, e)}
          aria-label="Maximum"
        />
      </div>
    </div>
  )
}
