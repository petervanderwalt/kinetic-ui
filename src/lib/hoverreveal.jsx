import React from 'react'
import { cx } from './motion.js'

export function HoverReveal({ label = 'Hover me', content = 'Revealed content', className }) {
  return (
    <div className={cx('k-hoverreveal', className)}>
      <span className="k-hoverreveal__label">{label}</span>
      <span className="k-hoverreveal__content">{content}</span>
    </div>
  )
}
