import React, { useMemo, useState } from 'react'
import { cx, glowHandlers } from './motion.js'
import { Copy, Arrow, Check } from './icons.jsx'

/* ============================================================
   Small info and action blocks: stat tiles, sparklines,
   gauges, meters, heat cells, action tiles, copy fields.
   ============================================================ */

export function Sparkline({ data = [], height = 26, tone = 'accent', area = true }) {
  const w = 100
  const h = height
  const { line, path, last } = useMemo(() => {
    if (!data.length) return { line: '', path: '', last: null }
    const min = Math.min(...data)
    const max = Math.max(...data)
    const span = max - min || 1
    const pts = data.map((v, i) => {
      const x = (i / Math.max(1, data.length - 1)) * w
      const y = h - 3 - ((v - min) / span) * (h - 7)
      return [x, y]
    })
    return {
      line: pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
      path: `M0,${h} L${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')} L${w},${h} Z`,
      last: pts[pts.length - 1],
    }
  }, [data, h])

  return (
    <svg
      className={cx('k-spark', `k-spark--${tone}`)}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {area && <path className="k-spark__area" d={path} />}
      <polyline className="k-spark__line" points={line} />
      {last && <circle className="k-spark__dot" cx={last[0]} cy={last[1]} r="1.6" />}
    </svg>
  )
}

export function StatTile({
  label = 'Throughput',
  value = '4,218',
  unit,
  delta,
  tone,
  data = [],
  action,
  className,
}) {
  return (
    <div className={cx('k-stat', 'k-glow', 'k-glow--ink', className)} {...glowHandlers()}>
      <div className="k-stat__top">
        <span className="k-stat__label">{label}</span>
        {action}
      </div>
      <div className="k-stat__value">
        {value}
        {unit && <span className="k-stat__unit">{unit}</span>}
      </div>
      <div className="k-stat__foot">
        {delta && (
          <span className="k-stat__delta" data-tone={tone || (delta.startsWith('-') ? 'down' : 'up')}>
            {delta.startsWith('-') ? '▼' : '▲'} {delta.replace('-', '')}
          </span>
        )}
        <span className="k-stat__spark">
          <Sparkline data={data} height={22} tone={tone === 'down' ? 'danger' : 'accent'} />
        </span>
      </div>
    </div>
  )
}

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

export function Gauge({ value = 68, max = 100, label = 'Load', unit = '%', size = 138 }) {
  const p = Math.min(1, Math.max(0, value / max))
  const ticks = Array.from({ length: 21 })
  return (
    <div className="k-gauge" style={{ width: size }}>
      <svg viewBox="0 0 100 92" className="k-gauge__svg">
        <path className="k-gauge__track" d={arcPath(50, 50, 38, -135, 135)} />
        <path
          className="k-gauge__val"
          d={arcPath(50, 50, 38, -135, -135 + 270 * p)}
          style={{ opacity: p > 0.004 ? 1 : 0 }}
        />
        {ticks.map((_, i) => {
          const a = -135 + (270 / (ticks.length - 1)) * i
          const [x1, y1] = polar(50, 50, 43, a)
          const [x2, y2] = polar(50, 50, 47, a)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="k-gauge__tick" />
        })}
        <text x="50" y="49" textAnchor="middle" className="k-gauge__num">
          {Math.round(value)}
        </text>
        <text x="50" y="60" textAnchor="middle" className="k-gauge__unit">
          {unit}
        </text>
      </svg>
      <span className="k-gauge__label">{label}</span>
    </div>
  )
}

export function Meter({ value = 64, label = 'Gain', segments = 22, peak = true }) {
  const lit = Math.round((value / 100) * segments)
  return (
    <div className="k-meter">
      <div className="k-meter__row">
        <span className="k-meter__label">{label}</span>
        <span className="k-meter__val">
          {value}
          <i>%</i>
        </span>
      </div>
      <div className="k-meter__track" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        {Array.from({ length: segments }).map((_, i) => (
          <span
            key={i}
            className="k-meter__seg"
            data-lit={i < lit || undefined}
            data-tone={i > segments - 4 ? 'hot' : i > segments - 8 ? 'warm' : 'cool'}
          />
        ))}
        {peak && <span className="k-meter__peak" style={{ left: `${value}%` }} />}
      </div>
    </div>
  )
}

export function Heatcells({ weeks = 16, days = 7, seed = 5, label = 'Activity' }) {
  const cells = useMemo(() => {
    const out = []
    for (let w = 0; w < weeks; w += 1) {
      for (let d = 0; d < days; d += 1) {
        const n = ((w * 7 + d * 13 + seed * 11) % 19) / 18
        out.push({ w, d, level: n < 0.15 ? 0 : n < 0.4 ? 1 : n < 0.65 ? 2 : n < 0.85 ? 3 : 4 })
      }
    }
    return out
  }, [weeks, days, seed])

  return (
    <div className="k-heat">
      <div className="k-heat__head">
        <span className="k-heat__label">{label}</span>
        <span className="k-heat__legend">
          less
          {[0, 1, 2, 3, 4].map((l) => (
            <i key={l} data-level={l || undefined} />
          ))}
          more
        </span>
      </div>
      <div className="k-heat__grid" style={{ '--cols': weeks }}>
        {cells.map((c) => (
          <span
            key={`${c.w}-${c.d}`}
            className="k-heat__cell"
            data-level={c.level || undefined}
            title={`${c.level * 3} changes · week ${c.w + 1}`}
          />
        ))}
      </div>
    </div>
  )
}

export function ActionTile({ icon, label = 'Action', hint, kbd, onClick, tone, className }) {
  return (
    <button
      type="button"
      className={cx('k-action', 'k-glow', className)}
      data-tone={tone}
      onClick={onClick}
      {...glowHandlers()}
    >
      <span className="k-action__icon">{icon}</span>
      <span className="k-action__body">
        <span className="k-action__label">{label}</span>
        {hint && <span className="k-action__hint">{hint}</span>}
      </span>
      {kbd && <kbd className="k-kbd">{kbd}</kbd>}
      <span className="k-action__go">
        <Arrow width={11} height={11} />
      </span>
    </button>
  )
}

export function KeyValue({ rows = [], className }) {
  return (
    <dl className={cx('k-kv', className)}>
      {rows.map((r) => (
        <div className="k-kv__row" key={r.k}>
          <dt>{r.k}</dt>
          <dd data-mono={r.mono || undefined}>{r.v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function CopyField({ value = '', label = 'Copy', className }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      /* clipboard can be blocked, the flash still reads */
    }
    setDone(true)
    setTimeout(() => setDone(false), 1200)
  }
  return (
    <button type="button" className={cx('k-copy', className)} onClick={copy} aria-label={label}>
      <code className="k-copy__val">{value}</code>
      <span className="k-copy__icon" data-done={done || undefined}>
        {done ? <Check width={12} height={12} /> : <Copy width={12} height={12} />}
      </span>
      <span className="k-copy__flash" data-done={done || undefined}>
        Copied
      </span>
    </button>
  )
}
