import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx, useDismiss } from './motion.js'
import { Check, Close, Sparkle } from './icons.jsx'

/* ---------------- Menu ---------------- */
export function Menu({ trigger, items, align = 'left' }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const triggerRef = useRef(null)
  const panelRef = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  const back = useCallback(() => {
    setOpen(false)
    triggerRef.current?.querySelector('button, [tabindex]')?.focus?.()
  }, [])
  useDismiss(panelRef, back, open)

  const show = () => {
    const r = triggerRef.current.getBoundingClientRect()
    const width = 196
    const left = align === 'right' ? Math.max(8, r.right - width) : Math.min(r.left, window.innerWidth - width - 8)
    setPos({ top: r.bottom + 5, left })
    setOpen((v) => !v)
  }

  useEffect(() => {
    if (!open) return
    const first = panelRef.current?.querySelector('.k-menu__item:not([disabled])')
    first?.focus?.()
  }, [open])

  const onPanelKey = (e) => {
    const list = [...(panelRef.current?.querySelectorAll('.k-menu__item:not([disabled])') || [])]
    if (!list.length) return
    const i = list.indexOf(document.activeElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      list[(i + 1) % list.length].focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      list[(i - 1 + list.length) % list.length].focus()
    } else if (e.key === 'Home') {
      e.preventDefault()
      list[0].focus()
    } else if (e.key === 'End') {
      e.preventDefault()
      list[list.length - 1].focus()
    } else if (e.key === 'Tab') {
      back()
    }
  }

  const wired = React.isValidElement(trigger)
    ? React.cloneElement(trigger, {
        'aria-haspopup': 'menu',
        'aria-expanded': open,
      })
    : trigger

  return (
    <span className="k-menu" ref={triggerRef}>
      <span onClick={show} style={{ display: 'inline-flex' }}>
        {wired}
      </span>
      {open &&
        createPortal(
          <div
            ref={panelRef}
            className="k-menu__panel"
            style={{ position: 'fixed', top: pos.top, left: pos.left, width: 196 }}
            role="menu"
            onKeyDown={onPanelKey}
          >
            {items.map((item, i) => {
              if (item === 'sep') return <div className="k-menu__sep" key={`s${i}`} />
              if (item.heading)
                return (
                  <div className="k-menu__label" key={`h${i}`}>
                    {item.heading}
                  </div>
                )
              return (
                <button
                  key={item.label}
                  role="menuitem"
                  type="button"
                  disabled={item.disabled}
                  className={cx('k-menu__item', item.danger && 'k-menu__item--danger')}
                  onClick={() => {
                    close()
                    item.onSelect?.()
                  }}
                >
                  {item.icon}
                  {item.label}
                  {item.key && <span className="k-menu__key">{item.key}</span>}
                </button>
              )
            })}
          </div>,
          document.body
        )}
    </span>
  )
}

/* ---------------- Toasts ---------------- */
const ToastCtx = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const id = useRef(0)

  const dismiss = useCallback((key) => {
    setToasts((all) => all.map((t) => (t.id === key ? { ...t, leaving: true } : t)))
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== key)), 200)
  }, [])

  const push = useCallback(
    (toast) => {
      const key = ++id.current
      setToasts((all) => [...all.slice(-3), { ...toast, id: key }])
      setTimeout(() => dismiss(key), toast.duration ?? 4200)
    },
    [dismiss]
  )

  const api = useMemo(() => ({ push, dismiss }), [push, dismiss])

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="k-toasts">
        {toasts.map((t) => (
          <div className="k-toast" key={t.id} data-leaving={t.leaving || undefined} role="status">
            <span className="k-toast__icon">
              {t.tone === 'done' ? <Check width={11} height={11} /> : <Sparkle width={11} height={11} />}
            </span>
            <div>
              <div className="k-toast__title">{t.title}</div>
              {t.message && <div className="k-toast__msg">{t.message}</div>}
            </div>
            <button
              type="button"
              className="k-btn k-btn--ghost k-btn--sm k-toast__close"
              aria-label="Dismiss"
              onClick={() => dismiss(t.id)}
            >
              <Close width={11} height={11} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
