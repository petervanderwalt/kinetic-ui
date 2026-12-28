import React, { useEffect, useRef } from 'react'
import { cx } from './motion.js'

export function FocusTrap({ active = true, children, className }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!active || !ref.current) return
    const el = ref.current
    const focusable = 'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
    const onKey = (e) => {
      if (e.key !== 'Tab') return
      const nodes = Array.from(el.querySelectorAll(focusable)).filter((n) => !n.disabled)
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    el.addEventListener('keydown', onKey)
    const first = el.querySelector(focusable)
    first?.focus()
    return () => el.removeEventListener('keydown', onKey)
  }, [active])
  return (
    <div ref={ref} className={cx('k-trap', className)}>
      {children}
    </div>
  )
}

export function LiveRegion({ message = '', politeness = 'polite', className }) {
  return (
    <div
      className={cx('k-live', className)}
      role="status"
      aria-live={politeness}
      aria-atomic="true"
    >
      {message}
    </div>
  )
}

export function SkipLink({ href = '#main', label = 'Skip to content', className }) {
  return (
    <a className={cx('k-skip', className)} href={href}>
      {label}
    </a>
  )
}
