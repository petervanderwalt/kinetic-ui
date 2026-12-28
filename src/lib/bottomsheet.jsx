import React, { useEffect } from 'react'
import { cx } from './motion.js'
import { Close } from './icons.jsx'

export function BottomSheet({ open, onClose, title = 'Details', children, className }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className={cx('k-sheet', className)}>
      <div className="k-sheet__back" onClick={onClose} />
      <div className="k-sheet__panel">
        <div className="k-sheet__handle" />
        <div className="k-sheet__head">
          <span className="k-sheet__title">{title}</span>
          <button type="button" className="k-sheet__close" onClick={onClose} aria-label="Close">
            <Close width={12} height={12} />
          </button>
        </div>
        <div className="k-sheet__body">{children}</div>
      </div>
    </div>
  )
}
