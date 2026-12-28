import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { ChevronRight, Search } from './icons.jsx'

/* ============================================================
   Developer readouts: log viewer, diff block, JSON tree,
   signature pad, before/after slider and a QR block.
   ============================================================ */

export const LOG_LINES = [
  { t: '11:02:14', level: 'info', msg: 'build 48 started · 3 workers' },
  { t: '11:02:15', level: 'info', msg: 'cache hit for src/lib/daw.jsx' },
  { t: '11:02:17', level: 'warn', msg: 'chunk index.css is 137 kB, over budget 120 kB' },
  { t: '11:02:18', level: 'info', msg: 'render queue drained in 214 ms' },
  { t: '11:02:19', level: 'error', msg: 'GET /favicon.ico → 404 (no route)' },
  { t: '11:02:19', level: 'warn', msg: 'retry 1 of 3 · edge fra1' },
  { t: '11:02:21', level: 'info', msg: 'deploy preview ready · 1.4 s' },
  { t: '11:02:22', level: 'ok', msg: 'health check 6 of 6 passed' },
]

export function LogViewer({ lines = LOG_LINES, className }) {
  const [level, setLevel] = useState('all')
  const [q, setQ] = useState('')
  const body = useRef(null)
  const shown = lines.filter(
    (l) => (level === 'all' || l.level === level) && (!q || l.msg.toLowerCase().includes(q.toLowerCase()))
  )

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [shown.length])

  return (
    <div className={cx('k-log', className)}>
      <div className="k-log__bar">
        <span className="k-log__dot" />
        <span className="k-log__title mono">build.log</span>
        <div className="k-log__filters">
          {['all', 'info', 'warn', 'error'].map((l) => (
            <button
              key={l}
              type="button"
              className="k-log__filter"
              data-on={level === l || undefined}
              data-level={l}
              onClick={() => setLevel(l)}
            >
              {l}
            </button>
          ))}
        </div>
        <span className="k-log__search">
          <Search width={10} height={10} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="grep"
            aria-label="Filter log"
          />
        </span>
      </div>
      <div className="k-log__body" ref={body}>
        {shown.map((l, i) => (
          <div className="k-log__line" key={`${l.t}-${i}`} data-level={l.level}>
            <span className="k-log__time mono">{l.t}</span>
            <span className="k-log__lvl mono">{l.level}</span>
            <span className="k-log__msg">{l.msg}</span>
          </div>
        ))}
        {!shown.length && <div className="k-log__none">no lines match</div>}
        <div className="k-log__line" data-level="cursor">
          <span className="k-log__time mono">11:02:23</span>
          <span className="k-log__lvl mono">tty</span>
          <span className="k-log__msg">
            <i className="k-log__caret" />
          </span>
        </div>
      </div>
      <div className="k-log__foot">
        <span className="mono">{shown.length} of {lines.length} lines</span>
        <span className="mono">follow · tail 40</span>
      </div>
    </div>
  )
}

export const DIFF_LINES = [
  { type: 'ctx', n: 41, text: 'export function Card({ lift = true, className }) {' },
  { type: 'del', n: 42, text: '  return <div className={cx(\'k-card\', className)}>' },
  { type: 'add', n: 42, text: '  return <div className={cx(\'k-card\', lift && \'k-card--lift\', className)}>' },
  { type: 'add', n: 43, text: '    {...glowHandlers()}' },
  { type: 'ctx', n: 44, text: '  >{children}</div>' },
  { type: 'ctx', n: 45, text: '}' },
]

export function DiffBlock({ lines = DIFF_LINES, file = 'src/lib/Display.jsx', className }) {
  const add = lines.filter((l) => l.type === 'add').length
  const del = lines.filter((l) => l.type === 'del').length
  return (
    <div className={cx('k-diff', className)}>
      <div className="k-diff__head">
        <span className="k-diff__file mono">{file}</span>
        <span className="k-diff__stat">
          <b data-add="">+{add}</b>
          <b data-del="">−{del}</b>
        </span>
      </div>
      <div className="k-diff__body">
        {lines.map((l, i) => (
          <div className="k-diff__line" key={i} data-type={l.type}>
            <span className="k-diff__sign mono">
              {l.type === 'add' ? '+' : l.type === 'del' ? '−' : ' '}
            </span>
            <span className="k-diff__n mono">{l.n}</span>
            <code className="k-diff__code">{l.text}</code>
          </div>
        ))}
      </div>
    </div>
  )
}

const JSON_DATA = {
  id: 'kinetic-ui',
  version: '0.1.4',
  private: false,
  tags: ['react', 'css', 'dense'],
  build: { target: 'es2020', minify: true, sourcemap: false },
  tokens: { radius: 8, control: 28, base: 12.5 },
}

function JsonNode({ name, value, depth, last }) {
  const [open, setOpen] = useState(depth < 2)
  const isObj = value !== null && typeof value === 'object'
  const kind = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value
  return (
    <div className="k-json__node" style={{ '--depth': depth }}>
      <div className="k-json__row" data-kind={kind}>
        {isObj ? (
          <button
            type="button"
            className="k-json__twist"
            data-open={open || undefined}
            aria-expanded={open}
            aria-label={`${open ? 'Collapse' : 'Expand'} ${name ?? 'root'}`}
            onClick={() => setOpen((v) => !v)}
          >
            <ChevronRight width={9} height={9} />
          </button>
        ) : (
          <span className="k-json__twist k-json__twist--leaf" />
        )}
        {name != null && <span className="k-json__key">{name}</span>}
        {isObj ? (
          <span className="k-json__brace">
            {Array.isArray(value) ? '[' : '{'}
            {!open && <i>…</i>}
            {!open && (Array.isArray(value) ? ']' : '}')}
            {open && <span className="k-json__count mono">{Array.isArray(value) ? value.length : Object.keys(value).length}</span>}
          </span>
        ) : (
          <span className="k-json__val" data-kind={kind}>
            {kind === 'string' ? `"${value}"` : String(value)}
          </span>
        )}
        {!last && !open && <span className="k-json__comma">,</span>}
      </div>
      {isObj && open && (
        <div className="k-json__kids">
          {Object.entries(value).map(([k, v], i, arr) => (
            <JsonNode key={k} name={k} value={v} depth={depth + 1} last={i === arr.length - 1} />
          ))}
          <div className="k-json__close mono" style={{ '--depth': depth }}>
            {Array.isArray(value) ? ']' : '}'}
            {!last && ','}
          </div>
        </div>
      )}
    </div>
  )
}

export function JsonTree({ data = JSON_DATA, className }) {
  return (
    <div className={cx('k-json', className)}>
      {Object.entries(data).map(([k, v], i, arr) => (
        <JsonNode key={k} name={k} value={v} depth={0} last={i === arr.length - 1} />
      ))}
    </div>
  )
}

export function SignaturePad({ className }) {
  const canvas = useRef(null)
  const [drawn, setDrawn] = useState(false)
  const [drag, setDrag] = useState(false)

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const box = el.getBoundingClientRect()
    el.width = box.width * dpr
    el.height = box.height * dpr
    const ctx = el.getContext('2d')
    ctx.scale(dpr, dpr)
    ctx.lineWidth = 2.1
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.strokeStyle = getComputedStyle(el).getPropertyValue('--k-ink') || '#15171c'
  }, [])

  const at = (e) => {
    const box = canvas.current.getBoundingClientRect()
    return [e.clientX - box.left, e.clientY - box.top]
  }

  return (
    <div className={cx('k-sign', className)} data-drawn={drawn || undefined}>
      <canvas
        ref={canvas}
        className="k-sign__pad"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          const ctx = canvas.current.getContext('2d')
          const [x, y] = at(e)
          ctx.beginPath()
          ctx.moveTo(x, y)
          setDrag(true)
        }}
        onPointerMove={(e) => {
          if (!drag) return
          const ctx = canvas.current.getContext('2d')
          const [x, y] = at(e)
          ctx.lineTo(x, y)
          ctx.stroke()
          if (!drawn) setDrawn(true)
        }}
        onPointerUp={() => setDrag(false)}
        onPointerCancel={() => setDrag(false)}
        aria-label="Signature pad"
      />
      <div className="k-sign__bar">
        <span className="k-sign__line" />
        <span className="k-sign__hint mono">{drawn ? 'signed · 2.1 px' : 'sign above the line'}</span>
        <button
          type="button"
          className="k-sign__clear"
          onClick={() => {
            const el = canvas.current
            const ctx = el.getContext('2d')
            ctx.clearRect(0, 0, el.width, el.height)
            setDrawn(false)
          }}
        >
          Clear
        </button>
      </div>
    </div>
  )
}

export function CompareSlider({ before = 'Before', after = 'After', className }) {
  const [pct, setPct] = useState(52)
  const ref = useRef(null)

  const place = (clientX) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return
    setPct(Math.min(98, Math.max(2, ((clientX - box.left) / box.width) * 100)))
  }

  return (
    <div
      className={cx('k-compare', className)}
      ref={ref}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        place(e.clientX)
      }}
      onPointerMove={(e) => e.buttons === 1 && place(e.clientX)}
      role="slider"
      tabIndex={0}
      aria-label="Compare before and after"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') setPct((v) => Math.max(2, v - 4))
        if (e.key === 'ArrowRight') setPct((v) => Math.min(98, v + 4))
      }}
    >
      <div className="k-compare__side" data-side="after">
        <span className="k-compare__blob k-compare__blob--a" />
        <span className="k-compare__blob k-compare__blob--b" />
        <span className="k-compare__label">{after}</span>
      </div>
      <div className="k-compare__side k-compare__side--before" style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}>
        <span className="k-compare__blob k-compare__blob--c" />
        <span className="k-compare__blob k-compare__blob--d" />
        <span className="k-compare__label">{before}</span>
      </div>
      <span className="k-compare__split" style={{ left: `${pct}%` }}>
        <i />
        <i />
        <i />
      </span>
    </div>
  )
}

export function QrBlock({ value = 'https://kinetic.dev/palette/indigo', className }) {
  const n = 21
  const cells = []
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      const finder =
        (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8)
      const ring =
        finder &&
        ((x % 7 === 0 || x % 7 === 6 || y % 7 === 0 || y % 7 === 6) ||
          (x % 7 > 1 && x % 7 < 5 && y % 7 > 1 && y % 7 < 5))
      const on = finder ? ring : (x * 7 + y * 13 + ((x * y) % 5)) % 3 === 0
      cells.push({ x, y, on })
    }
  }
  return (
    <div className={cx('k-qr', className)}>
      <div className="k-qr__code" aria-hidden="true">
        {cells.map((c) => (
          <i key={`${c.x}-${c.y}`} data-on={c.on || undefined} />
        ))}
      </div>
      <div className="k-qr__meta">
        <span className="k-qr__title">Scan to open</span>
        <code className="k-qr__val mono">{value.replace('https://', '')}</code>
        <span className="muted">21 × 21 · static</span>
      </div>
    </div>
  )
}
