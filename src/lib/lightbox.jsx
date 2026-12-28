import React, { useEffect } from 'react'
import { cx } from './motion.js'
import { Close } from './icons.jsx'

export function Lightbox({ open, src, alt = 'image', onClose, className }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className={cx('k-lightbox', className)} role="dialog" aria-modal="true">
      <div className="k-lightbox__back" onClick={onClose} />
      <img className="k-lightbox__img" src={src} alt={alt} />
      <button type="button" className="k-lightbox__close" onClick={onClose} aria-label="Close">
        <Close width={14} height={14} />
      </button>
    </div>
  )
}
