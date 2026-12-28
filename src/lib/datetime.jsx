import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx, useDismiss } from './motion.js'

/* ============================================================
   Time parts: calendar, date picker, date range, week
   schedule, relative time and a countdown.
   ============================================================ */

const WD = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const pad = (n) => String(n).padStart(2, '0')
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseDate = (s) => {
  const [y, m, d] = String(s || '').split('-').map(Number)
  return new Date(y || 2026, (m || 1) - 1, d || 1)
}
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const addDays = (d, n) => {
  const x = startOfDay(d)
  x.setDate(x.getDate() + n)
  return x
}
const shortDate = (s) => {
  const d = parseDate(s)
  return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`
}
const longDate = (s) => {
  const d = parseDate(s)
  return `${WD[(d.getDay() + 6) % 7]}, ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}`
}

const CalIcon = (p) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
)
const Chevron = (p) => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M9 5l7 7-7 7" />
  </svg>
)

function monthCells(year, month) {
  const first = new Date(year, month, 1)
  const lead = (first.getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  const out = []
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(year, month, i - lead + 1)
    out.push({ iso: isoDate(d), n: d.getDate(), inMonth: d.getMonth() === month, d })
  }
  return out
}

export function Calendar({
  value,
  onChange,
  markers = [],
  rangeFrom,
  rangeTo,
  className,
  today = isoDate(new Date()),
}) {
  const anchor = parseDate(value || rangeFrom || today)
  const [view, setView] = useState({ y: anchor.getFullYear(), m: anchor.getMonth() })
  const cells = monthCells(view.y, view.m)
  const from = rangeFrom || null
  const to = rangeTo || null

  const step = (n) =>
    setView((v) => {
      const d = new Date(v.y, v.m + n, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })

  const inRange = (iso) => from && to && iso > from && iso < to

  return (
    <div className={cx('k-cal', className)}>
      <div className="k-cal__head">
        <button type="button" className="k-cal__nav" onClick={() => step(-1)} aria-label="Previous month">
          <Chevron style={{ transform: 'rotate(180deg)' }} />
        </button>
        <span className="k-cal__month">
          {MONTHS[view.m]} <i>{view.y}</i>
        </span>
        <button type="button" className="k-cal__nav" onClick={() => step(1)} aria-label="Next month">
          <Chevron />
        </button>
      </div>
      <div className="k-cal__grid">
        {WD.map((d) => (
          <span key={d} className="k-cal__wd">
            {d}
          </span>
        ))}
        {cells.map((c) => (
          <button
            key={c.iso}
            type="button"
            className="k-cal__day"
            data-mute={!c.inMonth || undefined}
            data-today={c.iso === today || undefined}
            data-picked={(c.iso === value || c.iso === from || c.iso === to) || undefined}
            data-edge={(c.iso === from || c.iso === to) || undefined}
            data-inrange={inRange(c.iso) || undefined}
            onClick={() => onChange?.(c.iso)}
          >
            {c.n}
            {markers.includes(c.iso) && <i className="k-cal__dot" />}
          </button>
        ))}
      </div>
    </div>
  )
}

export function DatePicker({ value = '2026-12-27', onChange, label = 'Due date', className }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const ref = useRef(null)
  const pop = useRef(null)
  const close = () => setOpen(false)
  useDismiss(pop, close, open)

  const show = () => {
    const r = ref.current.getBoundingClientRect()
    setPos({ top: r.bottom + 5, left: Math.min(r.left, window.innerWidth - 258) })
    setOpen((v) => !v)
  }

  const pick = (v) => {
    onChange?.(v)
    setOpen(false)
  }
  return (
    <div className={cx('k-datepick', className)} ref={ref}>
      <button
        type="button"
        className="k-datepick__field"
        data-open={open || undefined}
        onClick={show}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <CalIcon />
        <span className="k-datepick__label">{label}</span>
        <span className="k-datepick__val mono">{shortDate(value)}</span>
        <span className="k-datepick__caret" data-open={open || undefined}>
          <Chevron style={{ transform: 'rotate(90deg)' }} />
        </span>
      </button>
      {open &&
        createPortal(
          <div
            className="k-datepick__pop"
            ref={pop}
            style={{ position: 'fixed', top: pos.top, left: pos.left }}
          >
            <Calendar value={value} onChange={pick} />
            <div className="k-datepick__foot">
              <button
                type="button"
                className="k-datepick__quick"
                onClick={() => pick(isoDate(new Date()))}
              >
                Today
              </button>
              <button
                type="button"
                className="k-datepick__quick"
                onClick={() => pick(isoDate(addDays(new Date(), 7)))}
              >
                In a week
              </button>
              <span className="k-datepick__echo mono">{longDate(value)}</span>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}

const preset = (n) => ({ from: isoDate(addDays(new Date(), -(n - 1))), to: isoDate(new Date()) })

export function DateRange({ from, to, onChange, className }) {
  const [range, setRange] = useState(
    from && to ? { from, to } : { from: '2026-12-01', to: '2026-12-27' }
  )
  const seen = useRef(`${from}|${to}`)
  const live = range

  useEffect(() => {
    const key = `${from}|${to}`
    if (key === seen.current) return
    seen.current = key
    if (from && to) setRange({ from, to })
  }, [from, to])

  const update = (next) => {
    setRange(next)
    onChange?.(next)
  }

  const pick = (iso) => {
    if (!live.from || (live.from && live.to)) update({ from: iso, to: '' })
    else if (iso < live.from) update({ from: iso, to: live.from })
    else update({ from: live.from, to: iso })
  }

  return (
    <div className={cx('k-daterange', className)}>
      <div className="k-daterange__presets">
        {[
          ['7 days', 7],
          ['30 days', 30],
          ['90 days', 90],
        ].map(([name, n]) => {
          const p = preset(n)
          const on = live.from === p.from && live.to === p.to
          return (
            <button
              key={name}
              type="button"
              className="k-daterange__preset"
              data-on={on || undefined}
              onClick={() => update(p)}
            >
              {name}
            </button>
          )
        })}
      </div>
      <Calendar value={live.from} rangeFrom={live.from} rangeTo={live.to} onChange={pick} />
      <div className="k-daterange__read">
        <span className="mono">{live.from || '—'}</span>
        <span className="k-daterange__arrow">→</span>
        <span className="mono">{live.to || 'pick end'}</span>
        <span className="k-daterange__len">{live.to ? daysBetween(live.from, live.to) : 0} days</span>
      </div>
    </div>
  )
}

function daysBetween(a, b) {
  return Math.round((parseDate(b) - parseDate(a)) / 86400000) + 1
}

export const SCHEDULE = [
  { day: 0, from: 9, to: 11.5, title: 'Standup', tone: 'accent' },
  { day: 0, from: 14, to: 16, title: 'Design review', tone: 'lime' },
  { day: 1, from: 10, to: 12, title: 'Build 48', tone: 'ink' },
  { day: 1, from: 13, to: 17, title: 'Pair session', tone: 'accent' },
  { day: 2, from: 8.5, to: 10, title: 'Sync', tone: 'lime' },
  { day: 2, from: 11, to: 15, title: 'Deep work', tone: 'ink' },
  { day: 3, from: 9, to: 12, title: 'QA pass', tone: 'accent' },
  { day: 4, from: 10, to: 11, title: 'Retro', tone: 'lime' },
  { day: 4, from: 13, to: 16, title: 'Ship', tone: 'accent' },
]

export function ScheduleRow({
  events = SCHEDULE,
  days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  start = 8,
  end = 18,
  className,
}) {
  const [picked, setPicked] = useState(null)
  const span = end - start
  const hours = Array.from({ length: span + 1 }, (_, i) => start + i)

  return (
    <div className={cx('k-sched', className)}>
      <div className="k-sched__head">
        <span className="k-sched__tick" />
        {hours.map((h) => (
          <span key={h} className="k-sched__hour mono">
            {pad(h)}:00
          </span>
        ))}
      </div>
      <div className="k-sched__body">
        {days.map((name, d) => (
          <div className="k-sched__row" key={name}>
            <span className="k-sched__day">{name}</span>
            <span className="k-sched__lane">
              {hours.map((h) => (
                <i key={h} className="k-sched__grid" />
              ))}
              {events
                .filter((e) => e.day === d)
                .map((e) => (
                  <button
                    key={e.title}
                    type="button"
                    className="k-sched__event"
                    data-tone={e.tone}
                    data-picked={picked === e.title || undefined}
                    style={{
                      left: `${((e.from - start) / span) * 100}%`,
                      width: `${((e.to - e.from) / span) * 100}%`,
                    }}
                    onClick={() => setPicked(picked === e.title ? null : e.title)}
                    title={`${e.title} · ${e.from}:00–${e.to}:00`}
                  >
                    <span>{e.title}</span>
                    <i className="mono">
                      {e.from}:00
                    </i>
                  </button>
                ))}
            </span>
          </div>
        ))}
      </div>
      <div className="k-sched__foot">
        <span className="mono">{events.length} blocks</span>
        <span className="k-sched__now">
          <i />
          now · 11:20
        </span>
      </div>
    </div>
  )
}

export function RelativeTime({ date = new Date(Date.now() - 132000), className }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 10000)
    return () => clearInterval(id)
  }, [])
  const then = date instanceof Date ? date.getTime() : parseDate(date).getTime()
  const sec = Math.max(1, Math.round((now - then) / 1000))
  const text =
    sec < 45
      ? 'just now'
      : sec < 3600
        ? `${Math.round(sec / 60)} min ago`
        : sec < 86400
          ? `${Math.round(sec / 3600)} h ago`
          : `${Math.round(sec / 86400)} d ago`
  return (
    <span className={cx('k-rel', className)} title={new Date(then).toISOString()}>
      <i className="k-rel__pulse" />
      {text}
    </span>
  )
}

export function Countdown({ seconds = 542, label = 'Session', className }) {
  const [left, setLeft] = useState(seconds)
  const [run, setRun] = useState(true)
  const total = seconds

  useEffect(() => {
    if (!run) return undefined
    const id = setInterval(() => setLeft((v) => (v <= 1 ? total : v - 1)), 1000)
    return () => clearInterval(id)
  }, [run, total])

  const mm = pad(Math.floor(left / 60))
  const ss = pad(left % 60)
  const pct = (left / total) * 100

  return (
    <div className={cx('k-count', className)} data-low={left < total * 0.2 || undefined}>
      <div className="k-count__top">
        <span className="k-count__label">{label}</span>
        <button type="button" className="k-count__toggle" onClick={() => setRun((v) => !v)}>
          {run ? 'Pause' : 'Resume'}
        </button>
      </div>
      <div className="k-count__time mono">
        <span>{mm}</span>
        <i>:</i>
        <span>{ss}</span>
      </div>
      <div className="k-count__track">
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="k-count__foot">
        <span className="muted">{run ? 'counting down' : 'held'}</span>
        <button type="button" className="k-count__reset" onClick={() => setLeft(total)}>
          Reset
        </button>
      </div>
    </div>
  )
}
