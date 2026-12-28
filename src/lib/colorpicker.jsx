import React, { useState } from 'react'
import { cx } from './motion.js'

export const COLOR_SWATCHES = [
  '#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9',
  '#a855f7', '#ec4899', '#14b8a6', '#f97316', '#64748b',
]

export function ColorPicker({ value = '#4f46e5', onChange, alpha = 100, onAlpha, className }) {
  const [hex, setHex] = useState(value)
  const [a, setA] = useState(alpha)

  const commit = (v) => {
    setHex(v)
    onChange?.(v)
  }

  return (
    <div className={cx('k-color', className)}>
      <div className="k-color__preview" style={{ background: hex, opacity: a / 100 }} />
      <div className="k-color__swatches">
        {COLOR_SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            className="k-color__swatch"
            style={{ background: c }}
            data-active={c === hex || undefined}
            onClick={() => commit(c)}
            aria-label={c}
          />
        ))}
      </div>
      <div className="k-color__row">
        <input
          className="k-color__hex"
          value={hex}
          onChange={(e) => setHex(e.target.value)}
          onBlur={() => commit(hex)}
          spellCheck={false}
        />
        <input
          type="range"
          min={0}
          max={100}
          value={a}
          className="k-color__alpha"
          onChange={(e) => {
            setA(+e.target.value)
            onAlpha?.(+e.target.value)
          }}
        />
      </div>
    </div>
  )
}
