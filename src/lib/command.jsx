import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from './motion.js'
import { Search, Arrow, Check, ChevronRight, Layers, Sparkle, Note, Sliders } from './icons.jsx'

/* ============================================================
   Navigation parts: a command palette, breadcrumb, stepper
   and a grouped side tree.
   ============================================================ */

export const COMMANDS = [
  {
    label: 'Navigate',
    items: [
      { id: 'go-grid', label: 'Go to Data grid', hint: 'Section 18', kbd: 'G D', icon: <Layers width={12} height={12} /> },
      { id: 'go-cal', label: 'Go to Calendar', hint: 'Section 17', kbd: 'G C', icon: <Note width={12} height={12} /> },
      { id: 'go-studio', label: 'Go to Studio', hint: 'Section 16', kbd: 'G S', icon: <Sliders width={12} height={12} /> },
    ],
  },
  {
    label: 'Actions',
    items: [
      { id: 'new', label: 'New pipeline', hint: 'Create from a template', kbd: '⌘N', icon: <Sparkle width={12} height={12} /> },
      { id: 'theme', label: 'Switch palette', hint: 'Open the theme dock', kbd: '⌘K', icon: <Sparkle width={12} height={12} /> },
      { id: 'export', label: 'Export flow as JSON', hint: 'routebay.json', kbd: '⌘E', icon: <Arrow width={12} height={12} /> },
    ],
  },
]

const CMD_STORE = 'kinetic.cmd.recent'

function readRecent(key) {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null
    const list = raw ? JSON.parse(raw) : null
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function CommandPalette({
  open = false,
  onClose,
  groups = COMMANDS,
  onRun,
  remember = true,
  storageKey = CMD_STORE,
  placeholder = 'Type a command or search…',
  className,
}) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const [recent, setRecent] = useState([])
  const input = useRef(null)

  const allGroups = useMemo(() => {
    if (!remember || !recent.length) return groups
    const byId = new Map()
    groups.forEach((g) => g.items.forEach((it) => byId.set(it.id, { ...it, group: g.label })))
    const top = recent.map((id) => byId.get(id)).filter(Boolean)
    return top.length ? [{ label: 'Recent', items: top }, ...groups] : groups
  }, [groups, recent, remember])

  const flat = useMemo(() => {
    const q = query.trim().toLowerCase()
    const out = []
    allGroups.forEach((g) => {
      g.items.forEach((it) => {
        if (!q || `${it.label} ${it.hint || ''}`.toLowerCase().includes(q)) out.push({ ...it, group: g.label })
      })
    })
    return out
  }, [allGroups, query])

  useEffect(() => {
    if (!open) return undefined
    setQuery('')
    setIndex(0)
    if (remember) setRecent(readRecent(storageKey))
    const t = setTimeout(() => input.current?.focus(), 30)
    return () => clearTimeout(t)
  }, [open, remember, storageKey])

  const keepRecent = (id) => {
    if (!remember || !id) return
    setRecent((list) => {
      const next = [id, ...list.filter((x) => x !== id)].slice(0, 5)
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        /* storage can be blocked */
      }
      return next
    })
  }

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (index > flat.length - 1) setIndex(0)
  }, [flat, index])

  if (!open) return null

  const run = (item) => {
    if (!item) return
    keepRecent(item.id)
    onRun?.(item)
    onClose?.()
  }

  const clearRecent = () => {
    setRecent([])
    setIndex(0)
    try {
      window.localStorage.removeItem(storageKey)
    } catch {
      /* storage can be blocked */
    }
  }

  let lastGroup = null
  return createPortal(
    <div className="k-cmd" role="presentation" onPointerDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={cx('k-cmd__panel', className)} role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="k-cmd__search">
          <Search width={13} height={13} />
          <input
            ref={input}
            className="k-cmd__input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIndex(0)
            }}
            placeholder={placeholder}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setIndex((i) => Math.min(flat.length - 1, i + 1))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setIndex((i) => Math.max(0, i - 1))
              }
              if (e.key === 'Enter') {
                e.preventDefault()
                run(flat[index])
              }
              if (e.key === 'Backspace' && !query && remember && recent.length) {
                clearRecent()
              }
            }}
          />
          <kbd className="k-kbd">esc</kbd>
        </div>
        <div className="k-cmd__list" role="listbox">
          {flat.length === 0 && (
            <div className="k-cmd__none">
              No command matches <b>“{query}”</b>
            </div>
          )}
          {flat.map((it, i) => {
            const showGroup = it.group !== lastGroup
            lastGroup = it.group
            return (
              <React.Fragment key={`${it.group}-${it.id}-${i}`}>
                {showGroup && <div className="k-cmd__group">{it.group}</div>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === index}
                  className="k-cmd__item"
                  data-on={i === index || undefined}
                  onPointerEnter={() => setIndex(i)}
                  onClick={() => run(it)}
                >
                  <span className="k-cmd__icon">{it.icon}</span>
                  <span className="k-cmd__label">{it.label}</span>
                  {it.hint && <span className="k-cmd__hint">{it.hint}</span>}
                  {it.kbd && <kbd className="k-kbd k-cmd__kbd">{it.kbd}</kbd>}
                </button>
              </React.Fragment>
            )
          })}
        </div>
        <div className="k-cmd__foot">
          <span>
            <kbd className="k-kbd">↑</kbd>
            <kbd className="k-kbd">↓</kbd> move
          </span>
          <span>
            <kbd className="k-kbd">↵</kbd> run
          </span>
          <span className="k-cmd__count mono">
            {recent.length && remember ? 'recent first · ' : ''}
            {flat.length} results
          </span>
        </div>
      </div>
    </div>,
    document.body
  )
}

export function Breadcrumb({ items = [], onPick, className }) {
  return (
    <nav className={cx('k-crumb', className)} aria-label="Breadcrumb">
      {items.map((it, i) => {
        const last = i === items.length - 1
        return (
          <React.Fragment key={it.label}>
            {i > 0 && (
              <span className="k-crumb__sep" aria-hidden="true">
                <ChevronRight width={9} height={9} />
              </span>
            )}
            <button
              type="button"
              className="k-crumb__item"
              data-current={last || undefined}
              onClick={() => !last && onPick?.(it, i)}
              aria-current={last ? 'page' : undefined}
            >
              {it.icon}
              {it.label}
            </button>
          </React.Fragment>
        )
      })}
    </nav>
  )
}

export function Stepper({ steps = [], active = 0, onStep, className }) {
  return (
    <ol className={cx('k-steps', className)}>
      {steps.map((s, i) => {
        const done = i < active
        const on = i === active
        return (
          <li
            key={s.label}
            className="k-steps__item"
            data-done={done || undefined}
            data-on={on || undefined}
            style={{ '--fill': done ? '100%' : on ? '50%' : '0%' }}
          >
            <button type="button" className="k-steps__btn" onClick={() => onStep?.(i)}>
              <span className="k-steps__dot">{done ? <Check width={10} height={10} /> : i + 1}</span>
              <span className="k-steps__text">
                <span className="k-steps__label">{s.label}</span>
                {s.hint && <span className="k-steps__hint">{s.hint}</span>}
              </span>
            </button>
            {i < steps.length - 1 && (
              <span className="k-steps__line" aria-hidden="true">
                <i />
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', count: 0 },
      { id: 'pipelines', label: 'Pipelines', count: 14 },
      { id: 'runs', label: 'Runs', count: 128 },
    ],
  },
  {
    label: 'Library',
    items: [
      { id: 'components', label: 'Components', count: 75 },
      { id: 'palettes', label: 'Palettes', count: 24 },
      { id: 'fonts', label: 'Fonts', count: 8 },
    ],
  },
  {
    label: 'Settings',
    items: [
      { id: 'team', label: 'Team', count: 6 },
      { id: 'keys', label: 'API keys', count: 2 },
    ],
  },
]

export function NavTree({ groups = NAV_GROUPS, value = 'components', onChange, className }) {
  const [closed, setClosed] = useState([])
  const flip = (label) =>
    setClosed((c) => (c.includes(label) ? c.filter((x) => x !== label) : [...c, label]))

  return (
    <nav className={cx('k-navtree', className)} aria-label="Side navigation">
      {groups.map((g) => {
        const open = !closed.includes(g.label)
        return (
          <div className="k-navtree__group" key={g.label} data-open={open || undefined}>
            <button type="button" className="k-navtree__head" onClick={() => flip(g.label)} aria-expanded={open}>
              <span className="k-navtree__twist">
                <ChevronRight width={9} height={9} />
              </span>
              {g.label}
            </button>
            <div className="k-navtree__list">
              <div>
                {g.items.map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    className="k-navtree__item"
                    data-on={value === it.id || undefined}
                    onClick={() => onChange?.(it.id)}
                  >
                    <span className="k-navtree__pip" />
                    {it.label}
                    {!!it.count && <span className="k-navtree__count mono">{it.count}</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )
      })}
    </nav>
  )
}
