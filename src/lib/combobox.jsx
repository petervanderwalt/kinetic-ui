import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Check, Search, Close } from './icons.jsx'

export const COMBO_OPTIONS = [
  { value: 'indigo', label: 'Indigo', hint: 'default' },
  { value: 'midnight', label: 'Midnight', hint: 'dark' },
  { value: 'paper', label: 'Paper', hint: 'light' },
  { value: 'lime', label: 'Lime', hint: 'accent' },
  { value: 'ember', label: 'Ember', hint: 'warm' },
  { value: 'ocean', label: 'Ocean', hint: 'cool' },
]

export function Combobox({
  options = COMBO_OPTIONS,
  value,
  onChange,
  placeholder = 'Search…',
  className,
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const wrap = useRef(null)
  const input = useRef(null)

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    const onDoc = (e) => {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const pick = (o) => {
    onChange?.(o.value)
    setQuery(o.label)
    setOpen(false)
  }

  const onKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((a) => Math.min(filtered.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered[active]) pick(filtered[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div ref={wrap} className={cx('k-combo', className)}>
      <div className="k-combo__field">
        <Search width={12} height={12} />
        <input
          ref={input}
          className="k-combo__input"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onKeyDown={onKey}
        />
        {query && (
          <button
            type="button"
            className="k-combo__clear"
            onClick={() => {
              setQuery('')
              input.current?.focus()
            }}
            aria-label="Clear"
          >
            <Close width={10} height={10} />
          </button>
        )}
      </div>
      {open && (
        <div className="k-combo__list" role="listbox">
          {filtered.length === 0 && <span className="k-combo__empty">no match</span>}
          {filtered.map((o, i) => (
            <button
              key={o.value}
              type="button"
              className="k-combo__opt"
              data-active={i === active || undefined}
              data-selected={o.value === value || undefined}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(o)}
            >
              <span>{o.label}</span>
              {o.hint && <span className="k-combo__hint">{o.hint}</span>}
              {o.value === value && <Check width={11} height={11} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
