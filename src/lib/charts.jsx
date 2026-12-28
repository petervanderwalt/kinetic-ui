import React, { useMemo, useState } from 'react'
import { cx } from './motion.js'

/* ============================================================
   Charts: line with a hover crosshair, grouped or stacked bars,
   donut and pie, scatter with a fit line, and candlesticks.
   All drawing is SVG or plain blocks, so every colour comes
   from the palette tokens and the motion from CSS.
   ============================================================ */

const TONES = ['accent', 'lime', 'danger', 'faint']
const toneOf = (i, tone) => tone || TONES[i % TONES.length]

const polar = (cx0, cy0, r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [cx0 + r * Math.cos(a), cy0 + r * Math.sin(a)]
}

const wedge = (cx0, cy0, r, ir, a0, a1) => {
  // a full turn cannot be drawn as one arc, split it in two
  if (a1 - a0 >= 359.9) {
    const [x1, y1] = polar(cx0, cy0, r, 0)
    const [x2, y2] = polar(cx0, cy0, r, 180)
    if (!ir) return `M${cx0} ${cy0} L${x1} ${y1} A${r} ${r} 0 1 1 ${x2} ${y2} A${r} ${r} 0 1 1 ${x1} ${y1} Z`
    const [x3, y3] = polar(cx0, cy0, ir, 180)
    const [x4, y4] = polar(cx0, cy0, ir, 0)
    return `M${x1} ${y1} A${r} ${r} 0 1 1 ${x2} ${y2} A${r} ${r} 0 1 1 ${x1} ${y1} M${x3} ${y3} A${ir} ${ir} 0 1 0 ${x4} ${y4} A${ir} ${ir} 0 1 0 ${x3} ${y3} Z`
  }
  const [x1, y1] = polar(cx0, cy0, r, a0)
  const [x2, y2] = polar(cx0, cy0, r, a1)
  const large = a1 - a0 > 180 ? 1 : 0
  if (!ir) return `M${cx0} ${cy0} L${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`
  const [x3, y3] = polar(cx0, cy0, ir, a1)
  const [x4, y4] = polar(cx0, cy0, ir, a0)
  return `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${ir} ${ir} 0 ${large} 0 ${x4} ${y4} Z`
}

function Keys({ series, focus, onFocus, values }) {
  return (
    <div className="k-chart__legend">
      {series.map((s, i) => (
        <span
          key={s.name}
          className="k-chart__key"
          data-c={toneOf(i, s.tone)}
          data-dim={(focus != null && focus !== i) || undefined}
          onMouseEnter={() => onFocus(i)}
          onMouseLeave={() => onFocus(null)}
        >
          <i />
          {s.name}
          {values && <b>{values[i]}</b>}
        </span>
      ))}
    </div>
  )
}

export function LineChart({
  series = [],
  labels = [],
  height = 116,
  area = true,
  grid = true,
  legend = true,
  format = (v) => v,
  className,
}) {
  const [hover, setHover] = useState(null)
  const [focus, setFocus] = useState(null)
  const n = Math.max(1, ...series.map((s) => s.data.length))

  const { lo, hi } = useMemo(() => {
    const all = series.flatMap((s) => s.data)
    if (!all.length) return { lo: 0, hi: 1 }
    const a = Math.min(...all)
    const b = Math.max(...all)
    const pad = (b - a || 1) * 0.14
    return { lo: a - pad, hi: b + pad }
  }, [series])

  const pts = (data) =>
    data.map((v, i) => {
      const x = (i / Math.max(1, n - 1)) * 100
      const y = 94 - ((v - lo) / (hi - lo || 1)) * 88
      return [x, y]
    })
  const linePath = (p) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
  const areaPath = (p) =>
    p.length ? `M0 100 L${p.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')} L100 100 Z` : ''

  const at = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1)))
    setHover(Math.round(ratio * (n - 1)))
  }
  const pos = (i) => `${(i / Math.max(1, n - 1)) * 100}%`

  return (
    <div className={cx('k-chart', 'k-chart--line', className)}>
      {legend && <Keys series={series} focus={focus} onFocus={setFocus} />}
      <div className="k-chart__plot" style={{ height }} onMouseMove={at} onMouseLeave={() => setHover(null)}>
        {grid && (
          <div className="k-chart__grid">
            {[0, 1, 2, 3].map((i) => (
              <i key={i} />
            ))}
          </div>
        )}
        <svg className="k-chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {area &&
            series.map((s, i) => (
              <path
                key={`f-${s.name}`}
                className="k-chart__fill"
                data-c={toneOf(i, s.tone)}
                data-dim={(focus != null && focus !== i) || undefined}
                d={areaPath(pts(s.data))}
                style={{ animationDelay: `${i * 110}ms` }}
              />
            ))}
          {series.map((s, i) => (
            <path
              key={`l-${s.name}`}
              className="k-chart__line"
              data-c={toneOf(i, s.tone)}
              data-dim={(focus != null && focus !== i) || undefined}
              d={linePath(pts(s.data))}
              style={{ animationDelay: `${i * 110}ms` }}
            />
          ))}
        </svg>
        {hover != null && (
          <span className="k-chart__cross" style={{ left: pos(hover) }} />
        )}
        {hover != null &&
          series.map((s, i) => {
            const p = pts(s.data)[hover]
            if (!p) return null
            return (
              <span
                key={`d-${s.name}`}
                className="k-chart__dot"
                data-c={toneOf(i, s.tone)}
                style={{ left: `${p[0]}%`, top: `${p[1]}%` }}
              />
            )
          })}
        {hover != null && (
          <div
            className="k-chart__tip"
            data-side={hover / Math.max(1, n - 1) > 0.58 ? 'left' : undefined}
            style={{ left: pos(hover) }}
          >
            <span className="k-chart__tip-h">{labels[hover] || `#${hover + 1}`}</span>
            {series.map((s, i) => (
              <span key={`t-${s.name}`} className="k-chart__tip-r" data-c={toneOf(i, s.tone)}>
                <i />
                {s.name}
                <b>{format(s.data[hover])}</b>
              </span>
            ))}
          </div>
        )}
      </div>
      {labels.length > 0 && (
        <div className="k-chart__axis">
          {labels.map((l, i) => (
            <span key={`${l}-${i}`} data-on={(hover === i) || undefined}>
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export function BarChart({
  series = [],
  labels = [],
  height = 116,
  stacked = false,
  grid = true,
  legend = true,
  format = (v) => v,
  className,
}) {
  const [hover, setHover] = useState(null)
  const [focus, setFocus] = useState(null)
  const max = useMemo(() => {
    if (stacked) return Math.max(1, ...labels.map((_, i) => series.reduce((s, x) => s + (x.data[i] || 0), 0)))
    return Math.max(1, ...series.flatMap((s) => s.data))
  }, [series, labels, stacked])

  return (
    <div className={cx('k-chart', 'k-chart--bar', className)}>
      {legend && <Keys series={series} focus={focus} onFocus={setFocus} />}
      <div className="k-chart__plot" style={{ height }}>
        {grid && (
          <div className="k-chart__grid">
            {[0, 1, 2, 3].map((i) => (
              <i key={i} />
            ))}
          </div>
        )}
        <div className="k-chart__groups">
          {labels.map((l, i) => (
            <div
              key={l}
              className="k-chart__group"
              data-on={(hover === i) || undefined}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <div className="k-chart__stack" data-stacked={stacked || undefined}>
                {series.map((s, si) => (
                  <span
                    key={s.name}
                    className="k-chart__bar"
                    data-c={toneOf(si, s.tone)}
                    data-dim={(focus != null && focus !== si) || undefined}
                    style={{
                      height: `${((s.data[i] || 0) / max) * 100}%`,
                      animationDelay: `${i * 34 + si * 46}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        {hover != null && (
          <div
            className="k-chart__tip"
            data-side={hover / Math.max(1, labels.length - 1) > 0.58 ? 'left' : undefined}
            style={{ left: `${((hover + 0.5) / labels.length) * 100}%` }}
          >
            <span className="k-chart__tip-h">{labels[hover]}</span>
            {series.map((s, si) => (
              <span key={`t-${s.name}`} className="k-chart__tip-r" data-c={toneOf(si, s.tone)}>
                <i />
                {s.name}
                <b>{format(s.data[hover])}</b>
              </span>
            ))}
            {stacked && (
              <span className="k-chart__tip-r">
                <i className="k-chart__tip-none" />
                All
                <b>{format(series.reduce((t, s) => t + (s.data[hover] || 0), 0))}</b>
              </span>
            )}
          </div>
        )}
      </div>
      {labels.length > 0 && (
        <div className="k-chart__axis">
          {labels.map((l, i) => (
            <span key={`${l}-${i}`} data-on={(hover === i) || undefined}>
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export function DonutChart({
  data = [],
  size = 124,
  hole = 0.62,
  label = 'Total',
  format = (v) => v,
  className,
}) {
  const [focus, setFocus] = useState(null)
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  let acc = 0
  const slices = data.map((d, i) => {
    const a0 = (acc / total) * 360
    acc += d.value
    const a1 = (acc / total) * 360
    return { ...d, a0, a1, i, pct: d.value / total }
  })
  const cur = focus != null ? slices[focus] : null
  const ir = 40 * Math.min(0.94, Math.max(0, hole))

  return (
    <div className={cx('k-chart', 'k-chart--donut', className)}>
      <div className="k-chart__donut" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="k-chart__ring" aria-hidden="true">
          {slices.map((s) => {
            const pad = s.a1 - s.a0 > 3 ? 1.1 : 0
            return (
              <path
                key={s.label}
                className="k-chart__slice"
                data-c={toneOf(s.i, s.tone)}
                data-on={(focus === s.i) || undefined}
                data-dim={(focus != null && focus !== s.i) || undefined}
                d={wedge(50, 50, 40, ir, s.a0 + pad, s.a1 - pad)}
                style={{ animationDelay: `${s.i * 70}ms` }}
                onMouseEnter={() => setFocus(s.i)}
                onMouseLeave={() => setFocus(null)}
              />
            )
          })}
        </svg>
        <div className="k-chart__center" data-flat={(ir < 1) || undefined}>
          <span className="k-chart__center-box">
            <span className="k-chart__center-h">{cur ? cur.label : label}</span>
            <span className="k-chart__center-v">{format(cur ? cur.value : total)}</span>
            <span className="k-chart__center-s">
              {cur ? `${Math.round(cur.pct * 100)}%` : `${data.length} parts`}
            </span>
          </span>
        </div>
      </div>
      <div className="k-chart__keys">
        {slices.map((s) => (
          <span
            key={s.label}
            className="k-chart__key"
            data-c={toneOf(s.i, s.tone)}
            data-on={(focus === s.i) || undefined}
            data-dim={(focus != null && focus !== s.i) || undefined}
            onMouseEnter={() => setFocus(s.i)}
            onMouseLeave={() => setFocus(null)}
          >
            <i />
            {s.label}
            <b>{Math.round(s.pct * 100)}%</b>
          </span>
        ))}
      </div>
    </div>
  )
}

export function ScatterPlot({
  points = [],
  height = 116,
  trend = true,
  xLabel,
  yLabel,
  format = (v) => v,
  className,
}) {
  const [hover, setHover] = useState(null)
  const { loX, hiX, loY, hiY, fit } = useMemo(() => {
    if (!points.length) return { loX: 0, hiX: 1, loY: 0, hiY: 1, fit: null }
    const xs = points.map((p) => p.x)
    const ys = points.map((p) => p.y)
    const a = Math.min(...xs)
    const b = Math.max(...xs)
    const c = Math.min(...ys)
    const d = Math.max(...ys)
    const mx = xs.reduce((s, v) => s + v, 0) / xs.length
    const my = ys.reduce((s, v) => s + v, 0) / ys.length
    let top = 0
    let bot = 0
    points.forEach((p) => {
      top += (p.x - mx) * (p.y - my)
      bot += (p.x - mx) ** 2
    })
    const m = bot ? top / bot : 0
    return { loX: a, hiX: b, loY: c, hiY: d, fit: { m, k: my - m * mx } }
  }, [points])

  const px = (v) => ((v - loX) / (hiX - loX || 1)) * 100
  const py = (v) => 94 - ((v - loY) / (hiY - loY || 1)) * 88
  const y1 = fit ? py(fit.m * loX + fit.k) : 0
  const y2 = fit ? py(fit.m * hiX + fit.k) : 0

  return (
    <div className={cx('k-chart', 'k-chart--scatter', className)}>
      <div className="k-chart__plot" style={{ height }}>
        <div className="k-chart__grid k-chart__grid--both">
          {[0, 1, 2, 3].map((i) => (
            <i key={`h${i}`} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={`v${i}`} data-v style={{ left: `${(i / 4) * 100}%` }} />
          ))}
        </div>
        {trend && fit && (
          <svg className="k-chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line className="k-chart__trend" x1="0" y1={y1} x2="100" y2={y2} />
          </svg>
        )}
        {points.map((p, i) => (
          <span
            key={p.label || i}
            className="k-chart__pt"
            data-c={toneOf(i, p.tone)}
            style={{
              left: `${px(p.x)}%`,
              top: `${py(p.y)}%`,
              animationDelay: `${i * 26}ms`,
              '--r': `${3 + (p.weight || 0)}px`,
            }}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
        {hover != null && points[hover] && (
          <div
            className="k-chart__tip"
            data-side={px(points[hover].x) > 58 ? 'left' : undefined}
            style={{ left: `${px(points[hover].x)}%`, top: `${Math.max(0, py(points[hover].y) - 6)}%` }}
          >
            <span className="k-chart__tip-h">{points[hover].label || `Point ${hover + 1}`}</span>
            <span className="k-chart__tip-r">
              <i className="k-chart__tip-none" />
              {xLabel || 'x'}
              <b>{format(points[hover].x)}</b>
            </span>
            <span className="k-chart__tip-r">
              <i className="k-chart__tip-none" />
              {yLabel || 'y'}
              <b>{format(points[hover].y)}</b>
            </span>
          </div>
        )}
      </div>
      <div className="k-chart__axis">
        <span>{format(loX)}</span>
        <span className="k-chart__axis-mid">{xLabel}</span>
        <span>{format(hiX)}</span>
      </div>
    </div>
  )
}

export function Candles({ data = [], height = 116, format = (v) => v, className }) {
  const [hover, setHover] = useState(null)
  const { lo, hi } = useMemo(() => {
    if (!data.length) return { lo: 0, hi: 1 }
    const l = Math.min(...data.map((d) => d.l))
    const h = Math.max(...data.map((d) => d.h))
    const pad = (h - l || 1) * 0.08
    return { lo: l - pad, hi: h + pad }
  }, [data])
  const scale = (v) => 100 - ((v - lo) / (hi - lo || 1)) * 100
  const top = (a, b) => Math.min(scale(a), scale(b))
  const hgt = (a, b) => Math.max(1.5, Math.abs(scale(a) - scale(b)))

  return (
    <div className={cx('k-chart', 'k-chart--candles', className)}>
      <div className="k-chart__plot" style={{ height }}>
        <div className="k-chart__grid">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} />
          ))}
        </div>
        <div className="k-chart__candles">
          {data.map((d, i) => {
            const up = d.c >= d.o
            return (
              <span
                key={d.label || i}
                className="k-chart__candle"
                data-up={up || undefined}
                data-on={(hover === i) || undefined}
                style={{ animationDelay: `${i * 24}ms` }}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              >
                <i className="k-chart__wick" style={{ top: `${scale(d.h)}%`, height: `${Math.max(1, scale(d.l) - scale(d.h))}%` }} />
                <i className="k-chart__body" style={{ top: `${top(d.o, d.c)}%`, height: `${hgt(d.o, d.c)}%` }} />
              </span>
            )
          })}
        </div>
        {hover != null && data[hover] && (
          <div
            className="k-chart__tip"
            data-side={hover / Math.max(1, data.length - 1) > 0.58 ? 'left' : undefined}
            style={{ left: `${((hover + 0.5) / data.length) * 100}%` }}
          >
            <span className="k-chart__tip-h">{data[hover].label || `Bar ${hover + 1}`}</span>
            {[
              ['open', data[hover].o],
              ['high', data[hover].h],
              ['low', data[hover].l],
              ['close', data[hover].c],
            ].map(([k, v]) => (
              <span key={k} className="k-chart__tip-r">
                <i className="k-chart__tip-none" />
                {k}
                <b>{format(v)}</b>
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="k-chart__axis">
        {data.map((d, i) => (
          <span key={`${d.label}-${i}`} data-on={(hover === i) || undefined}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------- demo data ---------- */

export const LINE_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const LINE_SERIES = [
  { name: 'Runs', data: [18, 24, 21, 34, 30, 42, 38, 47, 44, 58, 53, 64] },
  { name: 'Fails', data: [6, 9, 5, 11, 8, 7, 12, 9, 6, 8, 5, 3] },
]

export const BAR_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export const BAR_SERIES = [
  { name: 'Build', data: [42, 58, 36, 64, 52, 26, 19] },
  { name: 'Test', data: [28, 34, 41, 38, 30, 16, 12] },
  { name: 'Deploy', data: [12, 16, 9, 22, 18, 7, 5] },
]

export const DONUT_DATA = [
  { label: 'Cache', value: 38, tone: 'accent' },
  { label: 'Render', value: 26, tone: 'lime' },
  { label: 'Network', value: 18, tone: 'danger' },
  { label: 'Script', value: 11, tone: 'faint' },
  { label: 'Other', value: 7, tone: 'accent' },
]

export const PIE_DATA = [
  { label: 'Desktop', value: 54, tone: 'accent' },
  { label: 'Phone', value: 31, tone: 'lime' },
  { label: 'Tablet', value: 15, tone: 'faint' },
]

export const SCATTER_DATA = [
  { x: 12, y: 22, label: 'PR 1041' },
  { x: 18, y: 30, label: 'PR 1044' },
  { x: 24, y: 27, label: 'PR 1049' },
  { x: 31, y: 39, label: 'PR 1052' },
  { x: 36, y: 33, label: 'PR 1058' },
  { x: 41, y: 47, label: 'PR 1063' },
  { x: 46, y: 43, label: 'PR 1069' },
  { x: 52, y: 56, label: 'PR 1071' },
  { x: 58, y: 51, label: 'PR 1076' },
  { x: 61, y: 63, label: 'PR 1080' },
  { x: 67, y: 59, label: 'PR 1085' },
  { x: 72, y: 71, label: 'PR 1090' },
  { x: 78, y: 66, label: 'PR 1094' },
  { x: 84, y: 79, label: 'PR 1099' },
  { x: 89, y: 74, label: 'PR 1103' },
  { x: 94, y: 86, label: 'PR 1108' },
]

export const CANDLE_DATA = [
  { label: '9', o: 42, h: 48, l: 39, c: 46 },
  { label: '10', o: 46, h: 51, l: 44, c: 44 },
  { label: '11', o: 44, h: 47, l: 38, c: 40 },
  { label: '12', o: 40, h: 45, l: 37, c: 44 },
  { label: '13', o: 44, h: 52, l: 43, c: 50 },
  { label: '14', o: 50, h: 55, l: 48, c: 49 },
  { label: '15', o: 49, h: 53, l: 45, c: 47 },
  { label: '16', o: 47, h: 50, l: 41, c: 42 },
  { label: '17', o: 42, h: 46, l: 36, c: 38 },
  { label: '18', o: 38, h: 43, l: 35, c: 42 },
  { label: '19', o: 42, h: 49, l: 41, c: 48 },
  { label: '20', o: 48, h: 56, l: 47, c: 54 },
  { label: '21', o: 54, h: 58, l: 50, c: 52 },
  { label: '22', o: 52, h: 57, l: 49, c: 56 },
  { label: '23', o: 56, h: 62, l: 54, c: 60 },
  { label: '24', o: 60, h: 64, l: 55, c: 57 },
]
