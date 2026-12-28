import React from 'react'
import { cx } from './motion.js'

export function ColorWheel({ size = 120, className }) {
  const stops = Array.from({ length: 12 }, (_, i) => {
    const hue = i * 30
    return `${hue}deg, hsl(${hue}, 70%, 55%)`
  }).join(', ')
  return (
    <div className={cx('k-colorwheel', className)} style={{ width: size, height: size }}>
      <div className="k-colorwheel__disk" style={{ background: `conic-gradient(${stops})` }} />
      <div className="k-colorwheel__hole" />
    </div>
  )
}
