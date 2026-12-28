import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx, useDismiss, useFocusTrap } from './motion.js'
import { Close, Check, Sparkle, Trash, Search } from './icons.jsx'

/* ============================================================
   Non-happy-path parts: skeletons, empty state, banners,
   confirm dialog, side drawer and a popover.
   ============================================================ */

export function Skeleton({ w = '100%', h = 10, shape = 'bar', className, style }) {
  return (
    <span
      className={cx('k-skel', `k-skel--${shape}`, className)}
      style={{ width: w, height: h, ...style }}
      aria-hidden="true"
    />
  )
}

export function SkeletonCard({ lines = 3, className }) {
  return (
    <div className={cx('k-skelcard', className)} aria-busy="true" aria-label="Loading">
      <div className="k-skelcard__top">
        <Skeleton shape="circle" w={26} h={26} />
        <div className="k-skelcard__stack">
          <Skeleton w="46%" h={9} />
          <Skeleton w="28%" h={7} />
        </div>
      </div>
      <div className="k-skelcard__lines">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} w={`${92 - i * 14}%`} h={8} style={{ animationDelay: `${i * 90}ms` }} />
        ))}
      </div>
      <div className="k-skelcard__foot">
        <Skeleton w={54} h={20} shape="pill" />
        <Skeleton w={54} h={20} shape="pill" />
      </div>
    </div>
  )
}

export function EmptyState({
  icon,
  title = 'Nothing here yet',
  text = 'Create the first item and it will show up in this list.',
  action,
  className,
}) {
  return (
    <div className={cx('k-empty', className)}>
      <span className="k-empty__art" aria-hidden="true">
        <i />
        <i />
        <i />
        <span className="k-empty__icon">{icon || <Search width={14} height={14} />}</span>
      </span>
      <span className="k-empty__title">{title}</span>
      <span className="k-empty__text">{text}</span>
      {action && <span className="k-empty__action">{action}</span>}
    </div>
  )
}

export function Banner({
  tone = 'info',
  title = 'Heads up',
  text,
  action,
  onClose,
  className,
}) {
  const [gone, setGone] = useState(false)
  if (gone) return null
  return (
    <div className={cx('k-banner', className)} data-tone={tone} role="status">
      <span className="k-banner__mark" aria-hidden="true">
        {tone === 'danger' ? '!' : tone === 'ok' ? <Check width={11} height={11} /> : <Sparkle width={11} height={11} />}
      </span>
      <span className="k-banner__body">
        <span className="k-banner__title">{title}</span>
        {text && <span className="k-banner__text">{text}</span>}
      </span>
      {action}
      {onClose && (
        <button
          type="button"
          className="k-banner__close"
          onClick={() => {
            setGone(true)
            onClose()
          }}
          aria-label="Dismiss"
        >
          <Close width={11} height={11} />
        </button>
      )}
    </div>
  )
}

export function ConfirmDialog({
  open = false,
  title = 'Delete this pipeline?',
  text = 'The pipeline and its 12 runs will be removed. This cannot be undone.',
  confirmLabel = 'Delete',
  cancelLabel = 'Keep it',
  danger = true,
  onConfirm,
  onCancel,
  className,
}) {
  const ref = useRef(null)
  useFocusTrap(ref, open, onCancel)

  if (!open) return null
  return createPortal(
    <div className="k-modal" role="presentation" onPointerDown={(e) => e.target === e.currentTarget && onCancel?.()}>
      <div className={cx('k-modal__panel', className)} role="alertdialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <span className="k-modal__icon" data-danger={danger || undefined}>
          <Trash width={14} height={14} />
        </span>
        <span className="k-modal__title">{title}</span>
        <span className="k-modal__text">{text}</span>
        <div className="k-modal__actions">
          <button type="button" className="k-btn k-btn--ghost k-btn--sm" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={cx('k-btn k-btn--sm', danger ? 'k-btn--danger' : 'k-btn--solid')}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export function Drawer({ open = false, title = 'Details', onClose, children, side = 'right', width = 320 }) {
  const ref = useRef(null)
  useFocusTrap(ref, open, onClose)

  if (!open) return null
  return createPortal(
    <div className="k-drawer" data-side={side} role="presentation" onPointerDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <aside className="k-drawer__panel" style={{ '--w': `${width}px` }} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <header className="k-drawer__head">
          <span className="k-drawer__title">{title}</span>
          <button type="button" className="k-drawer__close" onClick={onClose} aria-label="Close">
            <Close width={12} height={12} />
          </button>
        </header>
        <div className="k-drawer__body">{children}</div>
      </aside>
    </div>,
    document.body
  )
}

export function Popover({ trigger, children, align = 'left', className }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const btn = useRef(null)
  const panel = useRef(null)
  const back = useCallback(() => {
    setOpen(false)
    btn.current?.querySelector('button, [tabindex]')?.focus?.()
  }, [])
  useDismiss(panel, back, open)

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector('a[href], button:not([disabled]), input, select, textarea, [tabindex]')?.focus?.()
  }, [open])

  const wired = React.isValidElement(trigger)
    ? React.cloneElement(trigger, {
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
      })
    : trigger

  const show = () => {
    const r = btn.current.getBoundingClientRect()
    const width = 208
    const left = align === 'right' ? Math.max(8, r.right - width) : Math.min(r.left, window.innerWidth - width - 8)
    setPos({ top: r.bottom + 6, left })
    setOpen((v) => !v)
  }

  return (
    <span className="k-pop" ref={btn}>
      <span onClick={show} style={{ display: 'inline-flex' }}>
        {wired}
      </span>
      {open &&
        createPortal(
          <div
            ref={panel}
            className={cx('k-pop__panel', className)}
            style={{ position: 'fixed', top: pos.top, left: pos.left, width: 208 }}
            role="dialog"
            tabIndex={-1}
          >
            {children}
          </div>,
          document.body
        )}
    </span>
  )
}
