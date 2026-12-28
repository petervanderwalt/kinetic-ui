import { useCallback, useEffect, useRef, useState } from 'react'

export const cx = (...parts) => parts.filter(Boolean).join(' ')

/* Cursor-following spotlight. Attach to any element with class k-glow. */
export function glowHandlers() {
  return {
    onPointerMove: (e) => {
      const el = e.currentTarget
      const r = el.getBoundingClientRect()
      el.style.setProperty('--k-mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--k-my', `${e.clientY - r.top}px`)
    },
  }
}

/* Tracks width + offset of a set of elements so an indicator can slide. */
export function useIndicator(index, deps = []) {
  const refs = useRef([])
  const [box, setBox] = useState({ x: 0, y: 0, w: 0, h: 0 })

  const measure = useCallback(() => {
    const el = refs.current[index]
    if (!el) return
    setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
  }, [index])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    refs.current.forEach((el) => el && ro.observe(el))
    return () => ro.disconnect()
  }, [measure, ...deps])

  return { refs, box, measure }
}

/* Keyboard map for a row of tabs / segments / options. */
export function tabKeys(e, values, current, onPick) {
  const i = values.indexOf(current)
  let next = null
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % values.length
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + values.length) % values.length
  else if (e.key === 'Home') next = 0
  else if (e.key === 'End') next = values.length - 1
  if (next === null) return false
  e.preventDefault()
  onPick(values[next])
  const btn = e.currentTarget.parentElement?.querySelectorAll('[role="tab"], [role="radio"]')?.[next]
  btn?.focus()
  return true
}

/* Keep Tab inside a panel while it is open, and give focus back on close. */
export function useFocusTrap(ref, active, onClose) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!active) return undefined
    const prev = document.activeElement
    const sel =
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    const t = setTimeout(() => {
      const list = ref.current?.querySelectorAll(sel)
      ;(list?.[0] || ref.current)?.focus?.()
    }, 0)
    const onKey = (e) => {
      if (e.key === 'Escape') {
        closeRef.current?.()
        return
      }
      if (e.key !== 'Tab' || !ref.current) return
      const list = [...ref.current.querySelectorAll(sel)].filter((el) => el.offsetParent !== null)
      if (!list.length) {
        e.preventDefault()
        ref.current.focus?.()
        return
      }
      const first = list[0]
      const last = list[list.length - 1]
      const here = document.activeElement
      if (e.shiftKey && (here === first || here === ref.current || !ref.current.contains(here))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && here === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      if (prev && typeof prev.focus === 'function' && document.contains(prev)) prev.focus()
    }
  }, [active, ref])
}

/* Close on outside click + Escape. */
export function useDismiss(ref, onDismiss, active) {
  useEffect(() => {
    if (!active) return
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onDismiss()
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onDismiss()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [ref, onDismiss, active])
}
