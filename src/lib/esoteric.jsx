import React, { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Arrow, Close } from './icons.jsx'

/* ============================================================
   Esoteric controls: a rotary knob, a digit drum, a patch
   bay with cables, a signal spectrum and a compass.
   ============================================================ */

const polar = (cx, cy, r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}
const arcPath = (cx, cy, r, start, end) => {
  const [x1, y1] = polar(cx, cy, r, start)
  const [x2, y2] = polar(cx, cy, r, end)
  const large = Math.abs(end - start) > 180 ? 1 : 0
  return `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}`
}

export function Knob({
  value = 42,
  min = 0,
  max = 100,
  step = 1,
  size = 84,
  label = 'Drive',
  unit = '%',
  onChange,
  className,
}) {
  const drag = useRef(null)
  const [active, setActive] = useState(false)
  const pct = (value - min) / (max - min || 1)
  const angle = -135 + pct * 270

  const commit = (v) => {
    const snapped = Math.round(v / step) * step
    onChange?.(Math.min(max, Math.max(min, snapped)))
  }

  return (
    <div className={cx('k-knob', className)} data-active={active || undefined} style={{ width: size }}>
      <button
        type="button"
        className="k-knob__dial"
        role="slider"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${value}${unit}`}
        aria-label={label}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { y: e.clientY, v: value }
          setActive(true)
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          commit(drag.current.v + (drag.current.y - e.clientY) / 1.8)
        }}
        onPointerUp={() => {
          drag.current = null
          setActive(false)
        }}
        onPointerCancel={() => {
          drag.current = null
          setActive(false)
        }}
        onWheel={(e) => commit(value + (e.deltaY < 0 ? step : -step))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
            e.preventDefault()
            commit(value + step)
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
            e.preventDefault()
            commit(value - step)
          } else if (e.key === 'PageUp') {
            e.preventDefault()
            commit(value + (max - min) / 10)
          } else if (e.key === 'PageDown') {
            e.preventDefault()
            commit(value - (max - min) / 10)
          } else if (e.key === 'Home') {
            e.preventDefault()
            commit(min)
          } else if (e.key === 'End') {
            e.preventDefault()
            commit(max)
          }
        }}
      >
        <svg viewBox="0 0 100 100" className="k-knob__svg" aria-hidden="true">
          <path className="k-knob__track" d={arcPath(50, 50, 40, -135, 135)} />
          <path
            className="k-knob__arc"
            d={arcPath(50, 50, 40, -135, -135 + 270 * pct)}
            style={{ opacity: pct > 0.004 ? 1 : 0 }}
          />
          {Array.from({ length: 21 }).map((_, i) => {
            const a = -135 + (270 / 20) * i
            const [x1, y1] = polar(50, 50, 45, a)
            const [x2, y2] = polar(50, 50, i % 5 === 0 ? 49.5 : 47.5, a)
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="k-knob__tick"
                data-major={i % 5 === 0 || undefined}
              />
            )
          })}
          <circle cx="50" cy="50" r="28" className="k-knob__body" />
          <g className="k-knob__pointer" style={{ transform: `rotate(${angle}deg)` }} transform-origin="50 50">
            <line x1="50" y1="50" x2="50" y2="27" className="k-knob__needle" />
          </g>
          <circle cx="50" cy="50" r="3" className="k-knob__cap" />
        </svg>
      </button>
      <div className="k-knob__read">
        <span className="k-knob__val">{value}</span>
        <span className="k-knob__unit">{unit}</span>
      </div>
      <span className="k-knob__label">{label}</span>
    </div>
  )
}

export function Odometer({ value = 1024, digits = 4, label = 'Distance', unit = 'm', className }) {
  const cells = String(Math.abs(Math.round(value)))
    .padStart(digits, '0')
    .slice(-digits)
    .split('')
  return (
    <div className={cx('k-odo', className)}>
      {label && <span className="k-odo__label">{label}</span>}
      <div className="k-odo__drum">
        {cells.map((d, i) => (
          <span className="k-odo__col" key={i}>
            <span
              className="k-odo__track"
              style={{ transform: `translateY(${-Number(d) * 22}px)` }}
            >
              {Array.from({ length: 10 }).map((_, n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ))}
        {unit && <span className="k-odo__unit">{unit}</span>}
      </div>
      <span className="k-odo__hint">rolls on change</span>
    </div>
  )
}

const BAY_OUT = [
  { id: 'osc', label: 'Osc', tone: 'accent' },
  { id: 'lfo', label: 'LFO', tone: 'lime' },
  { id: 'noise', label: 'Noise', tone: 'ink' },
]
const BAY_IN = [
  { id: 'filter', label: 'Filter' },
  { id: 'delay', label: 'Delay' },
  { id: 'vca', label: 'VCA' },
]

export function PatchBay({
  outputs = BAY_OUT,
  inputs = BAY_IN,
  initial = [
    { from: 'osc', to: 'filter' },
    { from: 'lfo', to: 'delay' },
    { from: 'noise', to: 'vca' },
  ],
  onChange,
  className,
}) {
  const wrap = useRef(null)
  const jacks = useRef({})
  const [cables, setCables] = useState(initial)
  const [pending, setPending] = useState(null)
  const [geo, setGeo] = useState({})

  const measure = useCallback(() => {
    const box = wrap.current?.getBoundingClientRect()
    if (!box) return
    const next = {}
    Object.entries(jacks.current).forEach(([key, el]) => {
      if (!el) return
      const r = el.getBoundingClientRect()
      next[key] = { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 }
    })
    setGeo(next)
  }, [])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (wrap.current) ro.observe(wrap.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  const update = (next) => {
    setCables(next)
    onChange?.(next)
  }

  const pick = (side, id) => {
    if (side === 'out') {
      setPending(pending === id ? null : id)
      return
    }
    if (!pending) return
    update([...cables.filter((c) => c.to !== id), { from: pending, to: id }])
    setPending(null)
  }

  const curve = (a, b) => {
    const dx = Math.max(26, Math.abs(b.x - a.x) * 0.45)
    return `M${a.x} ${a.y} C${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`
  }

  return (
    <div className={cx('k-patch', className)} ref={wrap}>
      <div className="k-patch__col">
        <span className="k-patch__title">Out</span>
        {outputs.map((o) => (
          <button
            key={o.id}
            type="button"
            ref={(el) => (jacks.current[`out:${o.id}`] = el)}
            className="k-patch__jack"
            data-side="out"
            data-tone={o.tone}
            data-on={pending === o.id || undefined}
            data-wired={cables.some((c) => c.from === o.id) || undefined}
            onClick={() => pick('out', o.id)}
            aria-pressed={pending === o.id}
          >
            <span className="k-patch__port" />
            {o.label}
          </button>
        ))}
      </div>

      <svg className="k-patch__wires" aria-hidden="true">
        {cables.map((c) => {
          const a = geo[`out:${c.from}`]
          const b = geo[`in:${c.to}`]
          if (!a || !b) return null
          return (
            <g key={`${c.from}-${c.to}`} className="k-patch__wire">
              <path d={curve(a, b)} className="k-patch__wirehit" onClick={() => update(cables.filter((x) => x !== c))} />
              <path d={curve(a, b)} className="k-patch__wireline" />
              <circle cx={a.x} cy={a.y} r="2.4" className="k-patch__plug" />
              <circle cx={b.x} cy={b.y} r="2.4" className="k-patch__plug" />
            </g>
          )
        })}
        {pending && geo[`out:${pending}`] && (
          <circle
            cx={geo[`out:${pending}`].x}
            cy={geo[`out:${pending}`].y}
            r="12"
            className="k-patch__pulse"
          />
        )}
      </svg>

      <div className="k-patch__col k-patch__col--in">
        <span className="k-patch__title">In</span>
        {inputs.map((i) => (
          <button
            key={i.id}
            type="button"
            ref={(el) => (jacks.current[`in:${i.id}`] = el)}
            className="k-patch__jack"
            data-side="in"
            data-armed={pending || undefined}
            data-wired={cables.some((c) => c.to === i.id) || undefined}
            onClick={() => pick('in', i.id)}
          >
            {i.label}
            <span className="k-patch__port" />
          </button>
        ))}
      </div>

      <div className="k-patch__foot">
        <span className="k-patch__count">{cables.length} cables</span>
        <button type="button" className="k-patch__clear" onClick={() => update([])}>
          <Close width={10} height={10} />
          Clear
        </button>
      </div>
    </div>
  )
}

export function Spectrum({ bars = 26, label = 'Spectrum', live = true, className }) {
  const heights = Array.from({ length: bars }, (_, i) => 22 + ((Math.sin(i * 1.63) + 1) / 2) * 62 + (i % 6) * 3)
  return (
    <div className={cx('k-spec', className)} data-live={live || undefined}>
      <div className="k-spec__head">
        <span className="k-spec__label">{label}</span>
        <span className="k-spec__badge">
          <i />
          {live ? 'live' : 'held'}
        </span>
      </div>
      <div className="k-spec__bars">
        {heights.map((h, i) => (
          <span
            key={i}
            className="k-spec__bar"
            style={{
              '--h': `${h}%`,
              '--d': `${(0.7 + (i % 7) * 0.18).toFixed(2)}s`,
              '--delay': `${(-i * 0.07).toFixed(2)}s`,
            }}
          />
        ))}
      </div>
      <div className="k-spec__foot">
        <span className="mono">40</span>
        <span className="k-spec__line" />
        <span className="mono">1k</span>
        <span className="k-spec__line" />
        <span className="mono">18k</span>
        <span className="k-spec__db mono">−6 dB</span>
      </div>
    </div>
  )
}

export function Compass({ heading = 42, onChange, size = 132, className }) {
  const ref = useRef(null)
  const [drag, setDrag] = useState(false)
  const set = (deg) => onChange?.(((deg % 360) + 360) % 360)

  const fromEvent = (e) => {
    const box = ref.current.getBoundingClientRect()
    const dx = e.clientX - (box.left + box.width / 2)
    const dy = e.clientY - (box.top + box.height / 2)
    return (Math.atan2(dx, -dy) * 180) / Math.PI
  }

  return (
    <div
      className={cx('k-compass', className)}
      ref={ref}
      data-drag={drag || undefined}
      style={{ width: size }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setDrag(true)
        set(fromEvent(e))
      }}
      onPointerMove={(e) => {
        if (drag) set(fromEvent(e))
      }}
      onPointerUp={() => setDrag(false)}
      onPointerCancel={() => setDrag(false)}
      role="slider"
      aria-label="Compass ring"
      aria-valuenow={Math.round(heading)}
      aria-valuemin={0}
      aria-valuemax={359}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault()
          set(heading + 5)
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault()
          set(heading - 5)
        } else if (e.key === 'Home') {
          e.preventDefault()
          set(0)
        }
      }}
    >
      <div className="k-compass__dial" style={{ transform: `rotate(${heading}deg)` }}>
        <svg viewBox="0 0 100 100" className="k-compass__svg" aria-hidden="true">
          <circle cx="50" cy="50" r="46" className="k-compass__ring" />
          <circle cx="50" cy="50" r="36" className="k-compass__ring k-compass__ring--inner" />
          {Array.from({ length: 72 }).map((_, i) => {
            const major = i % 6 === 0
            const [x1, y1] = polar(50, 50, major ? 38 : 41, i * 5)
            const [x2, y2] = polar(50, 50, 44, i * 5)
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="k-compass__tick"
                data-major={major || undefined}
              />
            )
          })}
          {[
            ['N', 0],
            ['E', 90],
            ['S', 180],
            ['W', 270],
          ].map(([l, a]) => {
            const [x, y] = polar(50, 50, 30, a)
            return (
              <text key={l} x={x} y={y + 2.6} textAnchor="middle" className="k-compass__card">
                {l}
              </text>
            )
          })}
          <path d="M50 16 L56 50 L50 46 L44 50 Z" className="k-compass__needle" />
          <path d="M50 84 L54 50 L50 53 L46 50 Z" className="k-compass__tail" />
          {Array.from({ length: 4 }).map((_, i) => {
            const [x, y] = polar(50, 50, 50, 45 + i * 90)
            return <circle key={i} cx={x} cy={y} r="1.3" className="k-compass__screw" />
          })}
        </svg>
      </div>
      <span className="k-compass__read mono">{String(Math.round(heading)).padStart(3, '0')}°</span>
      <span className="k-compass__hint">
        <Arrow width={9} height={9} />
        drag the ring or use arrows
      </span>
    </div>
  )
}
