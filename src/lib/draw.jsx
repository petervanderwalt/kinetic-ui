import React, { useMemo, useState } from 'react'
import { cx, useIndicator } from './motion.js'

/* ============================================================
   Drawing tools: a vertical tool rail, a tool options bar,
   a colour strip and a ruler. Inkscape-flavoured, compact.
   ============================================================ */

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const ToolIcon = ({ id }) => {
  switch (id) {
    case 'select':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <path d="M3 2l9 5.4-4 .9-1.6 3.4z" />
        </svg>
      )
    case 'node':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <path d="M2.5 13c2-6 9-9 11-9" />
          <rect x="1.4" y="12" width="2.4" height="2.4" />
          <rect x="6.6" y="6.6" width="2.4" height="2.4" />
          <rect x="12" y="3" width="2.4" height="2.4" />
        </svg>
      )
    case 'pen':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <path d="M2 14l2-4 8-8 2 2-8 8z" />
          <path d="M4 10l2 2" />
        </svg>
      )
    case 'pencil':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <path d="M3 13c3-1 2-5 5-6s3-3 5-4" />
        </svg>
      )
    case 'rect':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <rect x="2.5" y="3.5" width="11" height="9" rx="1" />
        </svg>
      )
    case 'ellipse':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <ellipse cx="8" cy="8" rx="5.6" ry="4.4" />
        </svg>
      )
    case 'text':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <path d="M3 3h10M8 3v10M6 13h4" />
        </svg>
      )
    case 'gradient':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <rect x="2.5" y="3.5" width="11" height="9" rx="1" />
          <path d="M2.5 12.5l11-9" strokeDasharray="1.6 1.6" />
        </svg>
      )
    case 'zoom':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <circle cx="7" cy="7" r="4.3" />
          <path d="M10.4 10.4L14 14M5 7h4M7 5v4" />
        </svg>
      )
    case 'dropper':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" {...stroke}>
          <path d="M9 5l2 2-5.5 5.5L3 13l.5-2.5z" />
          <path d="M9.6 3.4l1.2-1.2 2.9 2.9-1.2 1.2z" />
        </svg>
      )
    default:
      return null
  }
}

export const DRAW_TOOLS = [
  { id: 'select', name: 'Select', key: 'S' },
  { id: 'node', name: 'Edit nodes', key: 'N' },
  'sep',
  { id: 'pen', name: 'Bezier pen', key: 'B' },
  { id: 'pencil', name: 'Pencil', key: 'P' },
  'sep',
  { id: 'rect', name: 'Rectangle', key: 'R' },
  { id: 'ellipse', name: 'Ellipse', key: 'E' },
  { id: 'text', name: 'Text', key: 'T' },
  { id: 'gradient', name: 'Gradient', key: 'G' },
  'sep',
  { id: 'zoom', name: 'Zoom', key: 'Z' },
  { id: 'dropper', name: 'Dropper', key: 'D' },
]

export function DrawToolbar({ value = 'select', onChange, items = DRAW_TOOLS, className }) {
  const tools = useMemo(() => items.filter((t) => t !== 'sep'), [items])
  const index = Math.max(0, tools.findIndex((t) => t.id === value))
  const { refs, box } = useIndicator(index, [items])

  let n = -1
  return (
    <div className={cx('k-drawbar', className)}>
      <span
        className="k-drawbar__ind"
        style={{ transform: `translateY(${box.y - 4}px)`, height: box.h - 4, opacity: box.h ? 1 : 0 }}
        aria-hidden="true"
      />
      {items.map((t, i) => {
        if (t === 'sep') return <span key={`sep-${i}`} className="k-drawbar__sep" />
        n += 1
        const active = t.id === value
        return (
          <button
            key={t.id}
            ref={(el) => (refs.current[n] = el)}
            type="button"
            className="k-drawbar__tool"
            data-active={active || undefined}
            aria-label={t.name}
            aria-pressed={active}
            onClick={() => onChange?.(t.id)}
          >
            <ToolIcon id={t.id} />
            <span className="k-drawbar__tip">
              {t.name}
              <kbd className="k-kbd">{t.key}</kbd>
            </span>
          </button>
        )
      })}
    </div>
  )
}

function Swatch({ color, label, none }) {
  return (
    <button type="button" className={cx('k-sw2', none && 'is-none')} style={{ '--c': color }} aria-label={label}>
      {none && <span className="k-sw2__slash" />}
    </button>
  )
}

function Stepper({ value, min = 0, max = 99, onChange, unit }) {
  return (
    <span className="k-stepper">
      <button type="button" aria-label="Decrease" onClick={() => onChange?.(Math.max(min, value - 1))}>
        −
      </button>
      <span className="k-stepper__val">
        {value}
        {unit && <i>{unit}</i>}
      </span>
      <button type="button" aria-label="Increase" onClick={() => onChange?.(Math.min(max, value + 1))}>
        +
      </button>
    </span>
  )
}

const SNAP = ['Grid', 'Nodes']

export function ToolOptionsBar({
  tool = 'rect',
  fill = '#4f46e5',
  stroke = '#15171c',
  width = 2,
  radius = 4,
  onChange,
  className,
}) {
  const [snaps, setSnaps] = useState({ Grid: true, Nodes: true, Guides: false })
  const patch = (p) => onChange?.({ fill, stroke, width, radius, ...p })

  return (
    <div className={cx('k-toolopt', className)}>
      <span className="k-toolopt__name">
        <ToolIcon id={tool} />
        {DRAW_TOOLS.find((t) => t.id === tool)?.name || tool}
      </span>
      <span className="k-toolopt__div" />
      <div className="k-toolopt__body" key={tool}>
        {(tool === 'rect' || tool === 'ellipse') && (
          <>
            <span className="k-toolopt__field">
              <Swatch color={fill} label="Fill colour" />
            </span>
            <span className="k-toolopt__field">
              <Swatch color={stroke} label="Stroke colour" />
            </span>
            <span className="k-toolopt__field">
              <span className="k-toolopt__lab">W</span>
              <Stepper value={width} onChange={(v) => patch({ width: v })} unit="px" />
            </span>
            <span className="k-toolopt__field">
              <span className="k-toolopt__lab">Rx</span>
              <Stepper value={radius} onChange={(v) => patch({ radius: v })} unit="px" />
            </span>
          </>
        )}
        {(tool === 'pen' || tool === 'pencil') && (
          <>
            <span className="k-toolopt__field">
              <Swatch color={stroke} label="Stroke colour" />
            </span>
            <span className="k-toolopt__field">
              <span className="k-toolopt__lab">W</span>
              <Stepper value={width} onChange={(v) => patch({ width: v })} unit="px" />
            </span>
            <span className="k-toolopt__field">
              <span className="k-toolopt__lab">Smooth</span>
              <Stepper value={38} onChange={() => {}} unit="%" />
            </span>
          </>
        )}
        {tool === 'text' && (
          <>
            <span className="k-toolopt__field">
              <span className="k-toolopt__lab">Font</span>
              <span className="k-toolopt__pill">Inter</span>
            </span>
            <span className="k-toolopt__field">
              <span className="k-toolopt__lab">Size</span>
              <Stepper value={12} onChange={() => {}} unit="pt" />
            </span>
          </>
        )}
        {(tool === 'select' || tool === 'node') && (
          <>
            <span className="k-toolopt__field">
              <span className="k-toolopt__lab">X</span>
              <span className="k-toolopt__pill mono">128</span>
            </span>
            <span className="k-toolopt__field">
              <span className="k-toolopt__lab">Y</span>
              <span className="k-toolopt__pill mono">64</span>
            </span>
            <span className="k-toolopt__field">
              <span className="k-toolopt__lab">W</span>
              <span className="k-toolopt__pill mono">312</span>
            </span>
          </>
        )}
        {(tool === 'zoom' || tool === 'dropper' || tool === 'gradient') && (
          <span className="k-toolopt__hint">
            {tool === 'zoom'
              ? 'Click to zoom in, Alt-click to zoom out, drag to marquee.'
              : tool === 'dropper'
                ? 'Click any shape to pick its fill, Shift-click for the stroke.'
                : 'Drag across the shape to set the gradient direction.'}
          </span>
        )}
      </div>
      <span className="k-toolopt__div" />
      <div className="k-toolopt__snaps">
        {SNAP.map((s) => (
          <button
            key={s}
            type="button"
            className="k-toolopt__snap"
            data-on={snaps[s] || undefined}
            aria-pressed={Boolean(snaps[s])}
            onClick={() => setSnaps((v) => ({ ...v, [s]: !v[s] }))}
          >
            <span className="k-toolopt__snapdot" />
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

export const DRAW_PALETTE = [
  '#15171c', '#3a3f47', '#71787f', '#a9ada8', '#e4e4de', '#ffffff',
  '#7f1d1d', '#dc2626', '#f97316', '#f59e0b', '#eab308', '#c9f24b',
  '#3f6212', '#15803d', '#10b981', '#14b8a6', '#0e7490', '#0ea5e9',
  '#1d4ed8', '#4f46e5', '#7c3aed', '#a855f7', '#d946ef', '#ec4899',
]

export function PaletteStrip({
  colors = DRAW_PALETTE,
  fill = '#4f46e5',
  stroke = '#15171c',
  onFill,
  onStroke,
  className,
}) {
  return (
    <div className={cx('k-strip', className)}>
      <span className="k-strip__ends" aria-hidden="true">
        <span className="k-strip__none" data-tip="No paint" />
        <span className="k-strip__none k-strip__none--stroke" data-tip="No stroke" />
      </span>
      <div className="k-strip__cells">
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            className="k-strip__cell"
            style={{ '--c': c }}
            data-fill={fill === c || undefined}
            data-stroke={stroke === c || undefined}
            aria-label={`${c}${fill === c ? ', fill' : ''}${stroke === c ? ', stroke' : ''}`}
            aria-pressed={fill === c}
            title={`${c} — Enter sets fill, Shift+Enter sets stroke`}
            onClick={(e) => (e.shiftKey ? onStroke?.(c) : onFill?.(c))}
          />
        ))}
      </div>
    </div>
  )
}

export function Ruler({ length = 640, className }) {
  const ticks = useMemo(() => {
    const out = []
    for (let x = 0; x <= length; x += 8) {
      const major = x % 40 === 0
      out.push({ x, major, label: major && x % 80 === 0 ? x : null })
    }
    return out
  }, [length])

  return (
    <div className={cx('k-ruler', className)}>
      <svg width="100%" height="20" preserveAspectRatio="none" viewBox={`0 0 ${length} 20`}>
        {ticks.map((t) => (
          <line
            key={t.x}
            x1={t.x}
            x2={t.x}
            y1={t.major ? 8 : 13}
            y2={20}
            className={t.major ? 'k-ruler__tick is-major' : 'k-ruler__tick'}
          />
        ))}
        {ticks.filter((t) => t.label != null).map((t) => (
          <text key={`t${t.x}`} x={t.x + 2} y="7" className="k-ruler__num">
            {t.label}
          </text>
        ))}
      </svg>
    </div>
  )
}
