import React, { useEffect, useMemo, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Lock, More } from './icons.jsx'

/* ============================================================
   3D viewport. A real canvas: orbit a wireframe solid, zoom
   it, watch the axis gizmo follow. No WebGL, no dependencies.
   ============================================================ */

const PHI = (1 + Math.sqrt(5)) / 2

function normalize(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}

function makeGeometry(kind) {
  if (kind === 'cube') {
    const verts = []
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) verts.push(normalize([x, y, z]))
    const edges = []
    for (let i = 0; i < verts.length; i += 1) {
      for (let j = i + 1; j < verts.length; j += 1) {
        let diff = 0
        for (let k = 0; k < 3; k += 1) if (Math.sign(verts[i][k]) !== Math.sign(verts[j][k])) diff += 1
        if (diff === 1) edges.push([i, j])
      }
    }
    return { verts, edges }
  }
  const raw = [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
  ]
  const verts = raw.map(normalize)
  const edges = []
  for (let i = 0; i < verts.length; i += 1) {
    for (let j = i + 1; j < verts.length; j += 1) {
      const d = Math.hypot(
        verts[i][0] - verts[j][0],
        verts[i][1] - verts[j][1],
        verts[i][2] - verts[j][2]
      )
      if (Math.abs(d - 1.0515) < 0.02) edges.push([i, j])
    }
  }
  return { verts, edges }
}

function rgba(color, a) {
  const hex = String(color).trim()
  if (hex.startsWith('#')) {
    let h = hex.slice(1)
    if (h.length === 3) h = h.split('').map((c) => c + c).join('')
    const n = parseInt(h, 16)
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
  }
  const m = hex.match(/rgba?\(([^)]+)\)/)
  if (m) {
    const parts = m[1].split(',').map((v) => parseFloat(v))
    return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${a})`
  }
  return hex
}

const AXES = [
  ['x', [1, 0, 0]],
  ['y', [0, 1, 0]],
  ['z', [0, 0, 1]],
]

export function Scene3D({
  kind = 'ico',
  label = 'Scene',
  meta,
  height = 250,
  speed = 0.24,
  zoom = 1,
  onZoom,
  className,
  style,
}) {
  const canvasRef = useRef(null)
  const gizmoRef = useRef(null)
  const hudRef = useRef(null)
  const state = useRef({ yaw: 0.7, pitch: -0.34, zoom, drag: false, last: null })
  const zoomCb = useRef(onZoom)
  zoomCb.current = onZoom
  const [live, setLive] = useState(true)
  const geo = useMemo(() => makeGeometry(kind), [kind])

  useEffect(() => {
    state.current.zoom = zoom
  }, [zoom])

  useEffect(() => {
    const canvas = canvasRef.current
    const gizmo = gizmoRef.current
    const hud = hudRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    let accent = '#4f46e5'
    let line = '#d1d1c9'
    let ink = '#15171c'
    let surface = '#ffffff'
    let raf = 0
    let prev = performance.now()
    let fps = 60
    let fpsAt = prev
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const readTokens = () => {
      const cs = getComputedStyle(canvas)
      accent = cs.getPropertyValue('--k-accent').trim() || accent
      line = cs.getPropertyValue('--k-line-strong').trim() || line
      ink = cs.getPropertyValue('--k-ink').trim() || ink
      surface = cs.getPropertyValue('--k-surface').trim() || surface
    }
    readTokens()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const mo = new MutationObserver(readTokens)
    mo.observe(document.documentElement, { attributes: true })

    const rotate = (p) => {
      const { yaw, pitch } = state.current
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      const cx = Math.cos(pitch)
      const sx = Math.sin(pitch)
      const x1 = p[0] * cy + p[2] * sy
      const z1 = -p[0] * sy + p[2] * cy
      const y1 = p[1] * cx - z1 * sx
      const z2 = p[1] * sx + z1 * cx
      return [x1, y1, z2]
    }

    const focal = 3.6
    const project = (p) => {
      const base = Math.min(w, h) * 0.44 * state.current.zoom
      const s = base * (focal / Math.max(0.6, focal - p[2]))
      return [w / 2 + p[0] * s, h / 2 - p[1] * s, p[2]]
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)

      /* floor grid */
      ctx.lineWidth = 1
      const span = 2.2
      const step = 0.55
      for (let i = -span; i <= span + 0.001; i += step) {
        for (const axis of [0, 1]) {
          const a = axis === 0 ? [i, -1.05, -span] : [-span, -1.05, i]
          const b = axis === 0 ? [i, -1.05, span] : [span, -1.05, i]
          const pa = project(rotate(a))
          const pb = project(rotate(b))
          ctx.strokeStyle = rgba(line, 0.55)
          ctx.beginPath()
          ctx.moveTo(pa[0], pa[1])
          ctx.lineTo(pb[0], pb[1])
          ctx.stroke()
        }
      }

      const pts = geo.verts.map((v) => project(rotate(v)))

      /* edges, sorted far to near */
      const order = geo.edges
        .map(([a, b]) => ({ a, b, z: (pts[a][2] + pts[b][2]) / 2 }))
        .sort((p, q) => p.z - q.z)

      for (const e of order) {
        const alpha = 0.16 + Math.min(0.62, Math.max(0, (e.z + 1.1) / 2.2) * 0.62)
        ctx.strokeStyle = rgba(accent, alpha)
        ctx.lineWidth = e.z > 0.35 ? 1.5 : 1
        ctx.beginPath()
        ctx.moveTo(pts[e.a][0], pts[e.a][1])
        ctx.lineTo(pts[e.b][0], pts[e.b][1])
        ctx.stroke()
      }

      /* vertices */
      for (const p of pts) {
        const near = (p[2] + 1.1) / 2.2
        ctx.fillStyle = rgba(ink, 0.2 + Math.min(0.6, near) * 0.6)
        ctx.beginPath()
        ctx.arc(p[0], p[1], 1.1 + near * 1.3, 0, Math.PI * 2)
        ctx.fill()
        if (near > 0.72) {
          ctx.strokeStyle = rgba(surface, 0.9)
          ctx.lineWidth = 1
          ctx.stroke()
        }
      }

      /* centre cross */
      ctx.strokeStyle = rgba(accent, 0.5)
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(w / 2 - 4, h / 2)
      ctx.lineTo(w / 2 + 4, h / 2)
      ctx.moveTo(w / 2, h / 2 - 4)
      ctx.lineTo(w / 2, h / 2 + 4)
      ctx.stroke()

      /* gizmo */
      if (gizmo) {
        for (const [name, v] of AXES) {
          const p = rotate(v)
          const x = p[0] * 17
          const y = -p[1] * 17
          const ln = gizmo.querySelector(`[data-axis="${name}"]`)
          const tx = gizmo.querySelector(`[data-label="${name}"]`)
          if (ln) {
            ln.setAttribute('x2', x.toFixed(2))
            ln.setAttribute('y2', y.toFixed(2))
          }
          if (tx) {
            tx.setAttribute('x', (x * 1.36).toFixed(2))
            tx.setAttribute('y', (y * 1.36 + 2.4).toFixed(2))
          }
        }
      }

      /* hud */
      if (hud) {
        const yawDeg = ((state.current.yaw * 180) / Math.PI) % 360
        const pitchDeg = (state.current.pitch * 180) / Math.PI
        const deg = hud.querySelector('[data-hud="deg"]')
        const pch = hud.querySelector('[data-hud="pitch"]')
        const z = hud.querySelector('[data-hud="zoom"]')
        const f = hud.querySelector('[data-hud="fps"]')
        if (deg) deg.textContent = `${String(Math.round((yawDeg + 360) % 360)).padStart(3, '0')}°`
        if (pch) pch.textContent = `${pitchDeg > 0 ? '+' : ''}${pitchDeg.toFixed(0)}°`
        if (z) z.textContent = `${Math.round(state.current.zoom * 100)}%`
        if (f) f.textContent = `${Math.round(fps)} fps`
      }
    }

    const frame = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      if (!state.current.drag && !reduce) state.current.yaw += dt * speed
      fps = fps * 0.9 + (1 / Math.max(0.001, dt)) * 0.1
      draw()
      if (now - fpsAt > 500) fpsAt = now
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const onDown = (e) => {
      state.current.drag = true
      state.current.last = { x: e.clientX, y: e.clientY }
      canvas.setPointerCapture(e.pointerId)
      canvas.dataset.dragging = 'true'
    }
    const onMove = (e) => {
      if (!state.current.drag || !state.current.last) return
      const dx = e.clientX - state.current.last.x
      const dy = e.clientY - state.current.last.y
      state.current.yaw += dx * 0.009
      state.current.pitch = Math.max(-1.35, Math.min(1.35, state.current.pitch + dy * 0.006))
      state.current.last = { x: e.clientX, y: e.clientY }
    }
    const onUp = (e) => {
      state.current.drag = false
      state.current.last = null
      canvas.dataset.dragging = 'false'
      if (e.pointerId != null && canvas.hasPointerCapture?.(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId)
      }
    }
    const onWheel = (e) => {
      state.current.zoom = Math.max(0.55, Math.min(2.4, state.current.zoom * (e.deltaY > 0 ? 0.94 : 1.06)))
      zoomCb.current?.(state.current.zoom)
    }

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    canvas.addEventListener('wheel', onWheel, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('wheel', onWheel)
    }
  }, [geo, speed])

  return (
    <div className={cx('k-scene', className)} style={{ height, ...style }} data-live={live || undefined}>
      <canvas ref={canvasRef} className="k-scene__canvas" />
      <span className="k-scene__corner" data-c="tl" aria-hidden="true" />
      <span className="k-scene__corner" data-c="tr" aria-hidden="true" />
      <span className="k-scene__corner" data-c="bl" aria-hidden="true" />
      <span className="k-scene__corner" data-c="br" aria-hidden="true" />

      <div className="k-scene__tags">
        <span className="k-scene__label">{label}</span>
        {meta && <span className="k-scene__meta">{meta}</span>}
      </div>

      <button
        type="button"
        className="k-scene__play"
        aria-label={live ? 'Pause orbit' : 'Play orbit'}
        onClick={() => setLive((v) => !v)}
        data-paused={!live || undefined}
      >
        {live ? (
          <span className="k-scene__pause"><i /><i /></span>
        ) : (
          <span className="k-scene__tri" />
        )}
      </button>

      <svg ref={gizmoRef} className="k-scene__gizmo" viewBox="-26 -26 52 52" aria-hidden="true">
        <circle cx="0" cy="0" r="1.5" className="k-scene__gdot" />
        {AXES.map(([name]) => (
          <g key={name} data-tone={name}>
            <line data-axis={name} x1="0" y1="0" x2="0" y2="-17" className="k-scene__ax" />
            <text data-label={name} x="0" y="0" textAnchor="middle" className="k-scene__axlab">
              {name.toUpperCase()}
            </text>
          </g>
        ))}
      </svg>

      <div className="k-scene__hud" ref={hudRef}>
        <span data-hud="deg" className="mono">000°</span>
        <span data-hud="pitch" className="mono">0°</span>
        <span className="k-scene__sep" />
        <span data-hud="zoom" className="mono">100%</span>
        <span data-hud="fps" className="mono">60 fps</span>
      </div>
    </div>
  )
}

export function ViewportControls({ zoom = 100, onZoomIn, onZoomOut, onFit, grid, onGrid }) {
  const Btn = ({ label, children, onClick, active }) => (
    <button
      type="button"
      className="k-vp__btn"
      data-active={active || undefined}
      onClick={onClick}
      aria-label={label}
      data-tip={label}
    >
      {children}
    </button>
  )
  return (
    <div className="k-vp">
      <Btn label="Zoom in" onClick={onZoomIn}>
        <svg viewBox="0 0 16 16" width="13" height="13" className="k-vp__icon">
          <path d="M8 3v10M3 8h10" />
        </svg>
      </Btn>
      <Btn label="Zoom out" onClick={onZoomOut}>
        <svg viewBox="0 0 16 16" width="13" height="13" className="k-vp__icon">
          <path d="M3 8h10" />
        </svg>
      </Btn>
      <Btn label="Fit view" onClick={onFit}>
        <svg viewBox="0 0 16 16" width="13" height="13" className="k-vp__icon">
          <path d="M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3" />
        </svg>
      </Btn>
      <span className="k-vp__sep" />
      <Btn label="Toggle grid" onClick={onGrid} active={grid}>
        <svg viewBox="0 0 16 16" width="13" height="13" className="k-vp__icon">
          <path d="M3 3h10v10H3zM3 7h10M7 3v10" />
        </svg>
      </Btn>
      <span className="k-vp__zoom mono">{zoom}%</span>
    </div>
  )
}

export function LayerStack({ layers = [], value, onChange, className }) {
  return (
    <div className={cx('k-layers', className)}>
      {layers.map((l) => (
        <button
          key={l.id}
          type="button"
          className="k-layers__row"
          data-active={l.id === value || undefined}
          onClick={() => onChange?.(l.id)}
        >
          <span className="k-layers__eye" data-on={!l.hidden || undefined} aria-hidden="true">
            <span />
          </span>
          <span className="k-layers__dot" style={{ background: l.color }} />
          <span className="k-layers__name">{l.name}</span>
          {l.locked && (
            <span className="k-layers__lock">
              <Lock width={9} height={9} />
            </span>
          )}
        </button>
      ))}
      <button type="button" className="k-layers__add" aria-label="Layer options">
        <More width={12} height={12} />
      </button>
    </div>
  )
}
