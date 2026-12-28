import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Close, Arrow, Plus, Search, ChevronRight } from './icons.jsx'

/* ============================================================
   Workspace parts: saved views bar, bulk action bar, timeline,
   a coach-mark tour, sound and haptics cues, a generative brand
   surface and a small mobile shell.
   ============================================================ */

/* ---------------- saved views ---------------- */

export const WORKSPACE_VIEWS = [
  { id: 'all', name: 'All runs', query: '' },
  { id: 'failed', name: 'Failed', query: 'failed' },
  { id: 'mine', name: 'Mine', query: 'owner:me' },
]

function loadViews(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    const list = raw ? JSON.parse(raw) : null
    if (Array.isArray(list) && list.length) return list
  } catch {
    /* storage can be blocked */
  }
  return fallback
}

function storeViews(key, list) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list))
  } catch {
    /* storage can be full */
  }
}

export function WorkspaceBar({
  views = WORKSPACE_VIEWS,
  storageKey = 'kinetic.views.v1',
  onChange,
  className,
}) {
  const [list, setList] = useState(() =>
    (typeof window !== 'undefined' ? loadViews(storageKey, views) : views).map((v) => ({
      ...v,
      custom: v.custom ?? false,
    }))
  )
  const [active, setActive] = useState('all')
  const [query, setQuery] = useState('')
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState('')
  const inputId = useId()

  const emit = (view, q) => onChange?.({ view, query: q })

  const pick = (v) => {
    setActive(v.id)
    setQuery(v.query || '')
    emit(v.id, v.query || '')
  }

  const save = (e) => {
    e?.preventDefault()
    const label = name.trim() || `View ${list.length + 1}`
    const view = {
      id: `v-${Date.now().toString(36)}`,
      name: label,
      query: query.trim(),
      custom: true,
    }
    const next = [...list, view]
    setList(next)
    storeViews(storageKey, next)
    setActive(view.id)
    setNaming(false)
    setName('')
    emit(view.id, view.query)
  }

  const remove = (id) => {
    const next = list.filter((v) => v.id !== id)
    setList(next)
    storeViews(storageKey, next)
    if (active === id) {
      const first = next[0] || views[0]
      pick(first)
    }
  }

  const current = list.find((v) => v.id === active)

  return (
    <div className={cx('k-wsbar', className)}>
      <div className="k-wsbar__row">
        <div className="k-wsbar__views" role="tablist" aria-label="Saved views">
          {list.map((v) => (
            <span className="k-wsbar__view" key={v.id} data-on={v.id === active || undefined}>
              <button
                type="button"
                role="tab"
                aria-selected={v.id === active}
                tabIndex={v.id === active ? 0 : -1}
                className="k-wsbar__viewbtn"
                onKeyDown={(e) => {
                  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
                  e.preventDefault()
                  const i = list.findIndex((x) => x.id === active)
                  const next = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length]
                  pick(next)
                  e.currentTarget
                    .closest('.k-wsbar__views')
                    ?.querySelectorAll('.k-wsbar__viewbtn')
                    ?.[list.indexOf(next)]?.focus()
                }}
                onClick={() => pick(v)}
              >
                {v.name}
              </button>
              {v.custom && (
                <button
                  type="button"
                  className="k-wsbar__x"
                  aria-label={`Delete view ${v.name}`}
                  onClick={() => remove(v.id)}
                >
                  <Close width={8} height={8} />
                </button>
              )}
            </span>
          ))}
        </div>
        {naming ? (
          <form className="k-wsbar__save" onSubmit={save}>
            <input
              id={inputId}
              className="k-input k-wsbar__name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="View name"
              aria-label="New view name"
              autoFocus
            />
            <button type="submit" className="k-btn k-btn--solid k-btn--sm">
              Save
            </button>
            <button
              type="button"
              className="k-btn k-btn--ghost k-btn--sm"
              onClick={() => {
                setNaming(false)
                setName('')
              }}
            >
              Cancel
            </button>
          </form>
        ) : (
          <button
            type="button"
            className="k-btn k-btn--ghost k-btn--sm k-wsbar__add"
            onClick={() => setNaming(true)}
          >
            <Plus width={10} height={10} />
            Save view
          </button>
        )}
      </div>
      <div className="k-wsbar__row k-wsbar__row--filter">
        <span className="k-wsbar__search">
          <Search width={11} height={11} />
          <input
            className="k-input k-wsbar__query"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              emit('custom', e.target.value)
            }}
            placeholder="Filter runs…"
            aria-label="Filter runs"
          />
        </span>
        <span className="k-wsbar__hint mono">
          {current ? current.name : 'Custom'} · {list.length} views
        </span>
      </div>
    </div>
  )
}

/* ---------------- bulk selection bar ---------------- */

export const BULK_ACTIONS = [
  { id: 'assign', label: 'Assign' },
  { id: 'tag', label: 'Tag' },
  { id: 'archive', label: 'Archive' },
  { id: 'delete', label: 'Delete', tone: 'danger' },
]

export function BulkBar({
  count = 0,
  total,
  actions = BULK_ACTIONS,
  onAction,
  onClear,
  className,
}) {
  return (
    <div
      className={cx('k-bulk', className)}
      data-open={count > 0 || undefined}
      role="region"
      aria-label="Bulk actions"
    >
      <span className="k-bulk__count" role="status" aria-live="polite">
        {count > 0 ? `${count} selected${total != null ? ` of ${total}` : ''}` : 'No rows selected'}
      </span>
      <div className="k-bulk__acts">
        {actions.map((a) => (
          <button
            key={a.id}
            type="button"
            className="k-bulk__btn"
            data-tone={a.tone}
            disabled={count === 0}
            onClick={() => onAction?.(a.id)}
          >
            {a.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="k-bulk__clear"
        disabled={count === 0}
        onClick={() => onClear?.()}
      >
        Clear
      </button>
    </div>
  )
}

/* ---------------- timeline (Gantt) ---------------- */

export const TIMELINE_TASKS = [
  { id: 'tl-1', name: 'Spec', start: 0, span: 4, tone: 'accent', progress: 1, owner: 'AM' },
  { id: 'tl-2', name: 'Core parts', start: 3, span: 6, tone: 'lime', progress: 0.7, owner: 'KL' },
  { id: 'tl-3', name: 'Docs pass', start: 6, span: 5, tone: 'accent', progress: 0.35, owner: 'JD' },
  { id: 'tl-4', name: 'Package', start: 9, span: 4, tone: 'lime', progress: 0.2, owner: 'RT' },
  { id: 'tl-5', name: 'Release', start: 13, span: 3, tone: 'danger', progress: 0, owner: 'AM' },
]

export function Timeline({
  tasks: initial = TIMELINE_TASKS,
  days = 21,
  today = 7,
  onChange,
  className,
}) {
  const [tasks, setTasks] = useState(initial)

  const update = (id, patch) =>
    setTasks((list) => {
      const next = list.map((t) => (t.id === id ? { ...t, ...patch } : t))
      onChange?.(next)
      return next
    })

  return (
    <div className={cx('k-gantt', className)} style={{ '--days': days, '--today': today }}>
      <div className="k-gantt__head">
        <span className="k-gantt__corner mono">Task · day</span>
        <div className="k-gantt__ticks" aria-hidden="true">
          {Array.from({ length: days }).map((_, i) => (
            <span key={i} data-week={i % 7 === 0 || undefined} data-today={i === today || undefined}>
              {i + 1}
            </span>
          ))}
        </div>
      </div>
      <div className="k-gantt__rows">
        {today != null && <span className="k-gantt__today" aria-hidden="true" />}
        {tasks.map((t) => {
          const pct = Math.round(Math.max(0, Math.min(1, t.progress || 0)) * 100)
          return (
            <div className="k-gantt__row" key={t.id}>
              <span className="k-gantt__name">
                <i data-tone={t.tone} aria-hidden="true" />
                {t.name}
              </span>
              <div className="k-gantt__track">
                <button
                  type="button"
                  className="k-gantt__bar"
                  data-tone={t.tone}
                  style={{
                    gridColumn: `${Math.max(1, t.start + 1)} / span ${Math.max(1, Math.min(t.span, days - t.start))}`,
                  }}
                  aria-label={`${t.name}, day ${t.start + 1} to ${t.start + t.span}, ${pct}% done. Left and right arrows move it. Hold Shift to resize it.`}
                  title={`${t.name} · ${t.owner} · ${pct}%`}
                  onKeyDown={(e) => {
                    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
                    e.preventDefault()
                    const d = e.key === 'ArrowRight' ? 1 : -1
                    if (e.shiftKey) {
                      update(t.id, { span: Math.max(1, Math.min(days - t.start, t.span + d)) })
                    } else {
                      update(t.id, {
                        start: Math.max(0, Math.min(days - t.span, t.start + d)),
                      })
                    }
                  }}
                >
                  <i style={{ width: `${pct}%` }} aria-hidden="true" />
                  <span>{t.name}</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>
      <div className="k-gantt__foot">
        <span className="mono muted">
          {tasks.length} tasks · {days} days · day {today}
        </span>
        <span className="mono muted">← → move · Shift + ← → resize</span>
      </div>
    </div>
  )
}

/* ---------------- coach marks / tour ---------------- */

export const TOUR_STEPS = [
  {
    target: '#ws-views',
    title: 'Saved views',
    text: 'Pick a view, filter the list, then save the filter as a new view. Views stay in this browser.',
  },
  {
    target: '#ws-gantt',
    title: 'Timeline',
    text: 'Each bar lands on the day grid. Focus a bar and use the arrow keys to move it, or hold Shift to resize it.',
  },
  {
    target: '#tour-grid',
    title: 'Grid pro',
    text: 'Double-click a cell to edit it, drag a row handle to reorder rows, and pin a column so it stays on screen.',
  },
  {
    target: '#docs',
    title: 'Docs',
    text: 'Every export lives in the docs section. Search by name, then copy the import line.',
  },
]

export function Tour({ open = false, steps = TOUR_STEPS, onClose, onFinish, className }) {
  const [i, setI] = useState(0)
  const [box, setBox] = useState(null)
  const panel = useRef(null)
  const step = steps[i]
  const total = steps.length

  const close = () => onClose?.()
  const finish = () => {
    onClose?.()
    onFinish?.()
  }
  const next = () => (i >= total - 1 ? finish() : setI(i + 1))
  const prev = () => setI((n) => Math.max(0, n - 1))

  useEffect(() => {
    if (open) setI(0)
  }, [open])

  useEffect(() => {
    if (!open || !step) return undefined
    const place = () => {
      const el = step.target ? document.querySelector(step.target) : null
      if (!el) {
        setBox(null)
        return
      }
      const r = el.getBoundingClientRect()
      const w = Math.min(300, window.innerWidth - 24)
      const left = Math.min(window.innerWidth - w - 12, Math.max(12, r.left + r.width / 2 - w / 2))
      const below = r.bottom + 190 < window.innerHeight
      const top = below
        ? r.bottom + 14
        : Math.max(12, Math.min(window.innerHeight - 190, r.top - 14 - 150))
      setBox({
        top,
        left,
        w,
        ring: { top: r.top - 4, left: r.left - 4, w: r.width + 8, h: r.height + 8 },
      })
    }
    const el = step.target ? document.querySelector(step.target) : null
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    place()
    const t = setTimeout(place, 320)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, step])

  useEffect(() => {
    if (!open) return undefined
    panel.current?.focus?.()
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (!open || !step) return null

  return (
    <div className={cx('k-tour', className)}>
      <div className="k-tour__dim" aria-hidden="true" />
      {box && (
        <span
          className="k-tour__ring"
          aria-hidden="true"
          style={{
            top: box.ring.top,
            left: box.ring.left,
            width: box.ring.w,
            height: box.ring.h,
          }}
        />
      )}
      <div
        ref={panel}
        className="k-tour__panel"
        role="dialog"
        aria-modal="true"
        aria-label={`Tour step ${i + 1} of ${total}: ${step.title}`}
        tabIndex={-1}
        data-center={box ? undefined : true}
        style={box ? { top: box.top, left: box.left, width: box.w } : undefined}
      >
        <div className="k-tour__top">
          <span className="k-tour__step mono">
            {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <div className="k-tour__dots" aria-hidden="true">
            {steps.map((s, n) => (
              <i key={s.title} data-on={n === i || undefined} />
            ))}
          </div>
          <button type="button" className="k-tour__x" aria-label="End tour" onClick={close}>
            <Close width={9} height={9} />
          </button>
        </div>
        <span className="k-tour__title">{step.title}</span>
        <p className="k-tour__text">{step.text}</p>
        <div className="k-tour__acts">
          <button type="button" className="k-btn k-btn--ghost k-btn--sm" onClick={close}>
            Skip
          </button>
          <span className="k-tour__spacer" />
          <button
            type="button"
            className="k-btn k-btn--sm"
            disabled={i === 0}
            onClick={prev}
          >
            Back
          </button>
          <button type="button" className="k-btn k-btn--solid k-btn--sm" onClick={next}>
            {i >= total - 1 ? (
              'Finish'
            ) : (
              <>
                Next <Arrow width={11} height={11} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- sound and haptics ---------------- */

export const FEEL_CUES = [
  { id: 'tick', label: 'Tick', note: 'light press' },
  { id: 'toggle', label: 'Toggle', note: 'switch flick' },
  { id: 'open', label: 'Open', note: 'panel rise' },
  { id: 'done', label: 'Done', note: 'two-tone up' },
  { id: 'fail', label: 'Fail', note: 'short drop' },
]

const CUE_TONES = {
  tick: [[1900, 0.03, 0]],
  toggle: [[760, 0.04, 0]],
  open: [[420, 0.06, 0], [630, 0.06, 0.06]],
  done: [[660, 0.08, 0], [990, 0.1, 0.07]],
  fail: [[300, 0.09, 0], [190, 0.11, 0.08]],
}

let soundOn = null
let audioCtx = null

const SOUND_KEY = 'kinetic.sound'

export function isSoundOn() {
  if (soundOn === null) {
    soundOn = true
    try {
      if (typeof window !== 'undefined') soundOn = window.localStorage.getItem(SOUND_KEY) !== 'off'
    } catch {
      /* storage can be blocked */
    }
  }
  return soundOn
}

export function setSound(value) {
  soundOn = Boolean(value)
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off')
  } catch {
    /* storage can be blocked */
  }
  return soundOn
}

export function haptic(pattern = 8) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false
  return navigator.vibrate(pattern)
}

export function playCue(id = 'tick', opts = {}) {
  if (!isSoundOn()) return false
  if (typeof window === 'undefined') return false
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return false
  try {
    audioCtx = audioCtx || new AC()
    if (audioCtx.state === 'suspended') audioCtx.resume?.()
    const t0 = audioCtx.currentTime
    const tones = CUE_TONES[id] || CUE_TONES.tick
    const level = 0.08 * (opts.volume ?? 1)
    tones.forEach(([freq, dur, at]) => {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = freq
      const start = t0 + at
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(level, start + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(start)
      osc.stop(start + dur + 0.02)
    })
    if (opts.haptic !== false) haptic(opts.haptic ?? 6)
    return true
  } catch {
    return false
  }
}

export function SoundSwitch({ className }) {
  const [on, setOn] = useState(() => isSoundOn())
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Sound and haptics"
      className={cx('k-soundswitch', className)}
      data-on={on || undefined}
      onClick={() => {
        const next = setSound(!on)
        setOn(next)
        if (next) playCue('toggle')
      }}
    >
      <span className="k-soundswitch__dot" aria-hidden="true" />
      {on ? 'Sound on' : 'Sound off'}
    </button>
  )
}

/* ---------------- generative brand surface ---------------- */

function hashString(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function seeded(seed) {
  let s = seed || 1
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function BrandSurface({ seed = 'kinetic', kind = 'mesh', height = 132, className }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const shapes = useMemo(() => {
    const r = seeded(hashString(`${seed}:${kind}`))
    if (kind === 'grid') {
      const cols = 20
      const rows = 9
      return Array.from({ length: cols * rows }, (_, n) => {
        const x = n % cols
        const y = Math.floor(n / cols)
        const v = r()
        const wave = (Math.sin(x * 0.55 + y * 0.8) + 1) / 2
        return {
          x: x * 16 + 4,
          y: y * 16 + 8,
          on: v * 0.65 + wave * 0.55 > 0.72,
          tone: v > 0.82 ? 'lime' : 'accent',
        }
      })
    }
    if (kind === 'orbit') {
      return Array.from({ length: 7 }, (_, n) => ({
        rx: 26 + n * 18 + r() * 8,
        ry: 14 + n * 10 + r() * 6,
        rot: -18 + n * 7 + r() * 8,
        cx: 160 + (r() - 0.5) * 22,
        cy: 82 + (r() - 0.5) * 12,
        tone: n % 3 === 0 ? 'lime' : n % 3 === 1 ? 'accent' : 'ink',
        dot: r() > 0.4,
        dotAt: r() * Math.PI * 2,
        r: 2 + r() * 2.4,
      }))
    }
    return Array.from({ length: 6 }, (_, n) => ({
      cx: 26 + r() * 268,
      cy: 22 + r() * 116,
      r: 30 + r() * 44,
      tone: n % 3 === 0 ? 'lime' : n % 3 === 1 ? 'accent' : 'ink',
      o: 0.5 + r() * 0.4,
    }))
  }, [seed, kind])

  return (
    <div className={cx('k-brand', className)} data-kind={kind} style={{ height }}>
      <svg
        viewBox="0 0 320 160"
        preserveAspectRatio="xMidYMid slice"
        className="k-brand__svg"
        role="img"
        aria-label={`Generative ${kind} surface for seed ${seed}`}
      >
        <defs>
          <radialGradient id={`${uid}-bg`} cx="30%" cy="20%" r="90%">
            <stop offset="0%" stopColor="var(--k-accent-soft)" />
            <stop offset="100%" stopColor="var(--k-surface)" />
          </radialGradient>
          {kind === 'mesh' && (
            <filter id={`${uid}-blur`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
          )}
        </defs>
        <rect width="320" height="160" fill={`url(#${uid}-bg)`} />
        {kind === 'grid' && (
          <g>
            {shapes.map((s, n) =>
              s.on ? (
                <rect
                  key={n}
                  x={s.x}
                  y={s.y}
                  width="10"
                  height="10"
                  rx="2"
                  fill={s.tone === 'lime' ? 'var(--k-lime)' : 'var(--k-accent)'}
                  opacity={s.tone === 'lime' ? 0.85 : 0.7}
                />
              ) : null
            )}
          </g>
        )}
        {kind === 'mesh' && (
          <g filter={`url(#${uid}-blur)`}>
            {shapes.map((s, n) => (
              <circle
                key={n}
                cx={s.cx}
                cy={s.cy}
                r={s.r}
                fill={
                  s.tone === 'lime'
                    ? 'var(--k-lime)'
                    : s.tone === 'accent'
                      ? 'var(--k-accent)'
                      : 'var(--k-ink)'
                }
                opacity={s.o}
              />
            ))}
          </g>
        )}
        {kind === 'orbit' && (
          <g>
            {shapes.map((s, n) => {
              const px = s.cx + Math.cos(s.dotAt) * s.rx
              const py = s.cy + Math.sin(s.dotAt) * s.ry
              return (
                <g key={n} transform={`rotate(${s.rot} ${s.cx} ${s.cy})`}>
                  <ellipse
                    cx={s.cx}
                    cy={s.cy}
                    rx={s.rx}
                    ry={s.ry}
                    fill="none"
                    stroke={
                      s.tone === 'lime'
                        ? 'var(--k-lime)'
                        : s.tone === 'accent'
                          ? 'var(--k-accent)'
                          : 'var(--k-line-strong)'
                    }
                    strokeWidth={n === 2 ? 2 : 1}
                    opacity={0.7}
                  />
                  {s.dot && <circle cx={px} cy={py} r={s.r} fill="var(--k-accent)" />}
                </g>
              )
            })}
          </g>
        )}
      </svg>
      <span className="k-brand__tag mono">
        {kind} · {seed}
      </span>
    </div>
  )
}

/* ---------------- mobile shell ---------------- */

export function MobileShell({
  title = 'Kinetic',
  back = false,
  onBack,
  tabs = [],
  active,
  onChange,
  right,
  children,
  className,
}) {
  return (
    <div className={cx('k-mshell', className)}>
      <header className="k-mshell__bar">
        <span className="k-mshell__lead">
          {back && (
            <button type="button" className="k-mshell__back" aria-label="Back" onClick={onBack}>
              <ChevronRight width={12} height={12} style={{ transform: 'rotate(180deg)' }} />
            </button>
          )}
          <span className="k-mshell__title">{title}</span>
        </span>
        {right}
      </header>
      <div className="k-mshell__body">{children}</div>
      {tabs.length > 0 && (
        <nav className="k-mshell__tabs" aria-label={`${title} tabs`}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className="k-mshell__tab"
              data-on={t.id === active || undefined}
              aria-current={t.id === active ? 'page' : undefined}
              onClick={() => onChange?.(t.id)}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}

