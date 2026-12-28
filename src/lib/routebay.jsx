import React, { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Close } from './icons.jsx'

/* ============================================================
   Route bay: free-form blocks on a canvas with input and output
   ports. Drag a node by its head, drag a port to a port to lay
   a route. Click a route to cut it. Drag a block preset out of
   the palette (or click it) to drop a new block. Save keeps the
   flow in localStorage; Export downloads it as JSON.
   ============================================================ */

const NODE_W = 150
const HEAD_H = 24
const ROW_H = 20
const PAD_B = 10
const STORE_KEY = 'kinetic.routebay.v1'

const rowsFor = (n) => Math.max(1, Math.max(n.ins?.length || 0, n.outs?.length || 0))
const nodeHeight = (n) => HEAD_H + rowsFor(n) * ROW_H + PAD_B
const portY = (n, i) => n.y + HEAD_H + ROW_H / 2 + i * ROW_H
const inPoint = (n, i) => ({ x: n.x, y: portY(n, i) })
const outPoint = (n, i) => ({ x: n.x + NODE_W, y: portY(n, i) })

export const ROUTE_NODES = [
  { id: 'hook', title: 'Webhook', tone: 'accent', x: 14, y: 30, ins: [], outs: ['payload'] },
  { id: 'filter', title: 'Filter', tone: 'ink', x: 196, y: 30, ins: ['payload'], outs: ['pass', 'drop'] },
  { id: 'http', title: 'HTTP', tone: 'lime', x: 378, y: 8, ins: ['pass'], outs: ['200', '4xx'] },
  { id: 'debug', title: 'Debug', tone: 'ink', x: 378, y: 118, ins: ['drop'], outs: [] },
  { id: 'sink', title: 'Output', tone: 'accent', x: 538, y: 8, ins: ['200'], outs: [] },
]

export const ROUTE_LINKS = [
  { from: 'hook', out: 0, to: 'filter', in: 0 },
  { from: 'filter', out: 0, to: 'http', in: 0 },
  { from: 'filter', out: 1, to: 'debug', in: 0 },
  { from: 'http', out: 0, to: 'sink', in: 0 },
]

export const ROUTE_PRESETS = [
  { title: 'Webhook', tone: 'accent', ins: [], outs: ['payload'] },
  { title: 'Filter', tone: 'ink', ins: ['in'], outs: ['pass', 'drop'] },
  { title: 'HTTP', tone: 'lime', ins: ['in'], outs: ['200', '4xx'] },
  { title: 'Delay', tone: 'ink', ins: ['in'], outs: ['out'] },
  { title: 'Switch', tone: 'accent', ins: ['in'], outs: ['on', 'off'] },
  { title: 'Split', tone: 'lime', ins: ['in'], outs: ['a', 'b'] },
  { title: 'Merge', tone: 'ink', ins: ['a', 'b'], outs: ['out'] },
  { title: 'Debug', tone: 'ink', ins: ['in'], outs: [] },
]

const wirePath = (a, b) => {
  const dx = Math.max(34, Math.min(110, Math.abs(b.x - a.x) * 0.55))
  return `M${a.x} ${a.y} C${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`
}

const keyFor = (l) => `${l.from}.${l.out}->${l.to}.${l.in}`
const withKey = (l) => ({ from: l.from, out: l.out, to: l.to, in: l.in, key: keyFor(l) })
const plainLinks = (list) => list.map(({ from, out, to, in: into }) => ({ from, out, to, in: into }))

const nextId = (list) => {
  let max = 0
  list.forEach((n) => {
    const m = /^n(\d+)$/.exec(n.id)
    if (m) max = Math.max(max, Number(m[1]))
  })
  return `n${max + 1}`
}

const loadSaved = () => {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!Array.isArray(data?.nodes) || !Array.isArray(data?.links)) return null
    const ok = data.nodes.every(
      (n) => typeof n.id === 'string' && typeof n.x === 'number' && typeof n.y === 'number',
    )
    return ok ? data : null
  } catch {
    return null
  }
}

const Ico = ({ children, ...p }) => (
  <svg
    width={11}
    height={11}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    {children}
  </svg>
)
const SaveIcon = (p) => (
  <Ico {...p}>
    <path d="M5 4h11l3 3v13H5z" />
    <path d="M8 4v5h7V4" />
    <path d="M8 20v-6h8v6" />
  </Ico>
)
const ExportIcon = (p) => (
  <Ico {...p}>
    <path d="M12 3v11M8 7l4-4 4 4" />
    <path d="M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4" />
  </Ico>
)
const ResetIcon = (p) => (
  <Ico {...p}>
    <path d="M4 12a8 8 0 1 0 2.3-5.6" />
    <path d="M4 4v5h5" />
  </Ico>
)

export function RouteBay({
  initialNodes = ROUTE_NODES,
  initialLinks = ROUTE_LINKS,
  height = 300,
  onChange,
  className,
}) {
  const stage = useRef(null)
  const wrap = useRef(null)
  const savedRef = useRef(null)
  if (savedRef.current === null) savedRef.current = loadSaved() || false

  const [nodes, setNodes] = useState(() => (savedRef.current ? savedRef.current.nodes : initialNodes))
  const [links, setLinks] = useState(() =>
    (savedRef.current ? savedRef.current.links : initialLinks).map(withKey),
  )
  const [drag, setDrag] = useState(null)
  const [draft, setDraft] = useState(null)
  const [hot, setHot] = useState(null)
  const [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('')
  const [pal, setPal] = useState(null)
  const [palOver, setPalOver] = useState(false)
  const [savedTick, setSavedTick] = useState(0)
  const palDrag = useRef(null)
  const palMoved = useRef(false)

  const byId = useCallback((id) => nodes.find((n) => n.id === id), [nodes])

  useEffect(() => {
    onChange?.(plainLinks(links))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [links])

  const toLocal = (clientX, clientY) => {
    const box = wrap.current.getBoundingClientRect()
    return { x: clientX - box.left, y: clientY - box.top }
  }

  const clamp = (x, y, h) => {
    const box = wrap.current?.getBoundingClientRect()
    const w = box?.width || 720
    return {
      x: Math.max(4, Math.min(w - NODE_W - 4, x)),
      y: Math.max(4, Math.min(height - h - 4, y)),
    }
  }

  const moveTo = (id, x, y) =>
    setNodes((list) =>
      list.map((n) => (n.id === id ? { ...n, ...clamp(x, y, nodeHeight(n)) } : n)),
    )

  const handleMove = (e) => {
    if (drag) {
      const p = toLocal(e.clientX, e.clientY)
      moveTo(drag.id, p.x - drag.dx, p.y - drag.dy)
      return
    }
    if (!draft) return
    const p = toLocal(e.clientX, e.clientY)
    const el = document.elementFromPoint(e.clientX, e.clientY)
    const port = el?.closest?.('[data-port-in]')
    const nodeEl = el?.closest?.('[data-node-id]')
    setDraft((d) => (d ? { ...d, x: p.x, y: p.y } : d))
    setHot(
      port
        ? { node: port.dataset.node, port: Number(port.dataset.port), kind: 'in' }
        : nodeEl
          ? { node: nodeEl.dataset.nodeId, port: 0, kind: 'node' }
          : null,
    )
  }

  const handleUp = (e) => {
    if (draft) {
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const port = el?.closest?.('[data-port-in]')
      const nodeEl = el?.closest?.('[data-node-id]')
      const targetNode = port ? port.dataset.node : nodeEl?.dataset.nodeId
      const target = targetNode ? byId(targetNode) : null
      if (target && target.ins?.length) {
        const into = port ? Number(port.dataset.port) : 0
        const key = `${draft.from}.${draft.out}->${target.id}.${into}`
        setLinks((list) =>
          list.some((l) => l.key === key)
            ? list
            : [...list, { from: draft.from, out: draft.out, to: target.id, in: into, key }],
        )
        setStatus(`routed ${draft.from} → ${target.title}`)
      }
    }
    setDrag(null)
    setDraft(null)
    setHot(null)
  }

  const startDrag = (e, n) => {
    if (e.button !== 0) return
    const p = toLocal(e.clientX, e.clientY)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setSelected(n.id)
    setDrag({ id: n.id, dx: p.x - n.x, dy: p.y - n.y })
    e.preventDefault()
  }

  const startRoute = (e, n, out) => {
    if (e.button !== 0) return
    const p = toLocal(e.clientX, e.clientY)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setDraft({ from: n.id, out, x: p.x, y: p.y })
    setHot({ node: n.id, port: out, kind: 'out' })
    e.preventDefault()
    e.stopPropagation()
  }

  const cut = (key) => {
    setLinks((list) => list.filter((l) => l.key !== key))
    setStatus('route cut')
  }

  /* keyboard routing: Enter on an output starts a route, Enter on an input ends it */
  const kbdOut = (n, out) => {
    if (draft && draft.from === n.id && draft.out === out) {
      setDraft(null)
      setHot(null)
      setStatus('route cancelled')
      return
    }
    setDraft({ from: n.id, out, x: outPoint(n, out).x, y: outPoint(n, out).y })
    setHot({ node: n.id, port: out, kind: 'out' })
    setSelected(n.id)
    setStatus(`routing from ${n.title} ${n.outs?.[out] ?? ''} — pick an input port`)
  }

  const kbdIn = (n, into) => {
    if (!draft) {
      setStatus('pick an output port first, then an input port')
      return
    }
    const from = byId(draft.from)
    if (!from) {
      setDraft(null)
      return
    }
    const key = `${draft.from}.${draft.out}->${n.id}.${into}`
    setLinks((list) =>
      list.some((l) => l.key === key)
        ? list
        : [...list, { from: draft.from, out: draft.out, to: n.id, in: into, key }]
    )
    setStatus(`routed ${from.title} → ${n.title}`)
    setDraft(null)
    setHot(null)
  }

  const removeNode = (id) => {
    setNodes((list) => list.filter((n) => n.id !== id))
    setLinks((list) => list.filter((l) => l.from !== id && l.to !== id))
    if (selected === id) setSelected(null)
    setStatus('block removed')
  }

  const addNode = (spec, at) => {
    const h = HEAD_H + rowsFor(spec) * ROW_H + PAD_B
    const id = nextId(nodes)
    const raw = at || {
      x: 26 + (nodes.length % 5) * 24,
      y: 26 + ((nodes.length * 3) % 5) * 24,
    }
    const pos = clamp(raw.x, raw.y, h)
    setNodes((list) => [...list, { ...spec, id, x: pos.x, y: pos.y }])
    setSelected(id)
    setStatus(`${spec.title} added`)
  }

  /* ---- palette: drag out a preset, or click to add ---- */

  const stageUnder = (clientX, clientY) => {
    const el = document.elementFromPoint(clientX, clientY)
    return !!el?.closest?.('.k-bay__stage')
  }

  const startPalette = (e, spec) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    palMoved.current = false
    palDrag.current = { spec, sx: e.clientX, sy: e.clientY, moved: false }
    setPal({ ...spec, x: e.clientX, y: e.clientY })
    e.preventDefault()
  }

  const movePalette = (e) => {
    const d = palDrag.current
    if (!d) return
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5) return
      d.moved = true
      setSelected(null)
    }
    setPal((p) => (p ? { ...p, x: e.clientX, y: e.clientY } : p))
    setPalOver(stageUnder(e.clientX, e.clientY))
  }

  const endPalette = (e) => {
    const d = palDrag.current
    palDrag.current = null
    if (!d) return
    setPal(null)
    setPalOver(false)
    if (!d.moved) return
    palMoved.current = true
    if (!stageUnder(e.clientX, e.clientY)) {
      setStatus(`${d.spec.title} dropped outside the canvas`)
      return
    }
    const p = toLocal(e.clientX, e.clientY)
    addNode(d.spec, { x: p.x - NODE_W / 2, y: p.y - HEAD_H / 2 })
  }

  const cancelPalette = () => {
    palDrag.current = null
    setPal(null)
    setPalOver(false)
  }

  const clickPalette = (spec) => {
    if (palMoved.current) {
      palMoved.current = false
      return
    }
    addNode(spec)
  }

  /* ---- save / export / reset ---- */

  const payload = () => ({
    app: 'kinetic-ui',
    kind: 'routebay',
    version: 1,
    nodes,
    links: plainLinks(links),
  })

  const save = () => {
    const data = payload()
    delete data.app
    delete data.kind
    delete data.version
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data))
      savedRef.current = data
      setStatus(`saved ${nodes.length} blocks · ${links.length} routes`)
      setSavedTick((t) => t + 1)
    } catch {
      setStatus('could not save to this browser')
    }
  }

  const exportFlow = () => {
    const data = { ...payload(), exportedAt: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'routebay.json'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
    setStatus(`exported ${nodes.length} blocks · ${links.length} routes to routebay.json`)
  }

  const reset = () => {
    setNodes(initialNodes)
    setLinks(initialLinks.map(withKey))
    setSelected(null)
    try {
      localStorage.removeItem(STORE_KEY)
    } catch {
      /* storage is optional */
    }
    savedRef.current = false
    setStatus('reset to the default flow')
  }

  const incoming = (id, idx) => links.some((l) => l.to === id && l.in === idx)
  const outgoing = (id, idx) => links.some((l) => l.from === id && l.out === idx)

  const draftNode = draft ? byId(draft.from) : null

  return (
    <div className={cx('k-bay', className)}>
      <div className="k-bay__body">
        <aside className="k-bay__palette" aria-label="Block palette">
          <span className="k-bay__palette-h">Blocks</span>
          {ROUTE_PRESETS.map((spec) => (
            <button
              key={spec.title}
              type="button"
              className="k-bay__preset"
              data-tone={spec.tone}
              title={`Drag ${spec.title} onto the canvas, or click to add it`}
              onPointerDown={(e) => startPalette(e, spec)}
              onPointerMove={movePalette}
              onPointerUp={endPalette}
              onPointerCancel={cancelPalette}
              onClick={() => clickPalette(spec)}
            >
              <i />
              <span className="k-bay__preset-name">{spec.title}</span>
              <span className="k-bay__preset-ports mono">
                {spec.ins.length || '·'}→{spec.outs.length || '·'}
              </span>
            </button>
          ))}
          <span className="k-bay__palette-foot">drag out or click</span>
        </aside>

        <div className="k-bay__main">
          <div className="k-bay__bar">
            <span className="k-bay__label">
              <span className="k-bay__live" />
              flow
            </span>
            <div className="k-bay__tools">
              <button
                type="button"
                className="k-bay__tool"
                onClick={save}
                data-saved={savedTick ? true : undefined}
                title="Save the blocks and routes in this browser"
              >
                <SaveIcon />
                Save
              </button>
              <button
                type="button"
                className="k-bay__tool"
                onClick={exportFlow}
                title="Download the blocks and routes as routebay.json"
              >
                <ExportIcon />
                Export
              </button>
              <button
                type="button"
                className="k-bay__tool"
                onClick={() => {
                  setLinks([])
                  setStatus('routes cleared')
                }}
                title="Remove every route"
              >
                <Close width={10} height={10} />
                Routes
              </button>
              <button
                type="button"
                className="k-bay__tool"
                onClick={reset}
                title="Load the default flow"
              >
                <ResetIcon />
                Reset
              </button>
              <span className="k-bay__count mono">
                {nodes.length} blocks · {links.length} routes
              </span>
            </div>
          </div>

          <div
            className="k-bay__stage"
            ref={stage}
            style={{ height }}
            data-draft={draft || undefined}
            data-drop={palOver || undefined}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) setSelected(null)
            }}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            onKeyDown={(e) => {
              if (e.key !== 'Escape') return
              if (draft) {
                setDraft(null)
                setHot(null)
                setStatus('route cancelled')
              } else {
                setSelected(null)
              }
            }}
          >
            <div className="k-bay__canvas" ref={wrap}>
              <svg className="k-bay__wires" aria-hidden="true">
                {links.map((l) => {
                  const a = byId(l.from)
                  const b = byId(l.to)
                  if (!a || !b || !b.ins?.[l.in] || !a.outs?.[l.out]) return null
                  const p1 = outPoint(a, l.out)
                  const p2 = inPoint(b, l.in)
                  const d = wirePath(p1, p2)
                  return (
                    <g
                      key={l.key}
                      className="k-bay__wire"
                      data-tone={a.tone}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => cut(l.key)}
                    >
                      <path d={d} className="k-bay__hit" />
                      <path d={d} className="k-bay__line" />
                      <path d={d} className="k-bay__flow" />
                      <circle cx={p1.x} cy={p1.y} r="2.6" className="k-bay__plug" />
                      <circle cx={p2.x} cy={p2.y} r="2.6" className="k-bay__plug" />
                    </g>
                  )
                })}
                {draft && draftNode && (
                  <path
                    className="k-bay__draft"
                    d={wirePath(outPoint(draftNode, draft.out), { x: draft.x, y: draft.y })}
                  />
                )}
              </svg>

              {nodes.map((n) => (
                <div
                  key={n.id}
                  className="k-bay__node"
                  data-node-id={n.id}
                  data-tone={n.tone}
                  data-selected={selected === n.id || undefined}
                  data-hot={(hot?.node === n.id && (hot.kind !== 'in' || n.ins?.length)) || undefined}
                  style={{ left: n.x, top: n.y, width: NODE_W, height: nodeHeight(n) }}
                >
                  <div
                    className="k-bay__head"
                    tabIndex={0}
                    role="group"
                    aria-label={`Move ${n.title}. Arrow keys move the block.`}
                    onFocus={() => setSelected(n.id)}
                    onKeyDown={(e) => {
                      const d = e.shiftKey ? 24 : 8
                      if (e.key === 'ArrowLeft') moveTo(n.id, n.x - d, n.y)
                      else if (e.key === 'ArrowRight') moveTo(n.id, n.x + d, n.y)
                      else if (e.key === 'ArrowUp') moveTo(n.id, n.x, n.y - d)
                      else if (e.key === 'ArrowDown') moveTo(n.id, n.x, n.y + d)
                      else return
                      e.preventDefault()
                    }}
                    onPointerDown={(e) => startDrag(e, n)}
                  >
                    <span className="k-bay__dot" />
                    <span className="k-bay__title">{n.title}</span>
                    <span className="k-bay__id mono">{n.id}</span>
                    <button
                      type="button"
                      className="k-bay__kill"
                      aria-label={`Remove ${n.title}`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => removeNode(n.id)}
                    >
                      <Close width={9} height={9} />
                    </button>
                  </div>

                  <div className="k-bay__rows">
                    {Array.from({ length: rowsFor(n) }).map((_, i) => (
                      <div className="k-bay__row" key={i}>
                        <span className="k-bay__port-label">{n.ins?.[i] ?? ''}</span>
                        <span className="k-bay__port-label k-bay__port-label--out">
                          {n.outs?.[i] ?? ''}
                        </span>
                      </div>
                    ))}
                  </div>

                  {n.ins?.map((label, i) => (
                    <button
                      key={`in-${label}-${i}`}
                      type="button"
                      data-port-in
                      data-node={n.id}
                      data-port={i}
                      className="k-bay__port k-bay__port--in"
                      data-wired={incoming(n.id, i) || undefined}
                      data-hot={
                        (hot?.node === n.id && hot.kind === 'in' && hot.port === i) || undefined
                      }
                      style={{ top: HEAD_H + ROW_H / 2 + i * ROW_H - 7 }}
                      aria-label={`Input ${label} on ${n.title}`}
                      onClick={(e) => {
                        if (e.detail === 0) kbdIn(n, i)
                      }}
                    />
                  ))}
                  {n.outs?.map((label, i) => (
                    <button
                      key={`out-${label}-${i}`}
                      type="button"
                      className="k-bay__port k-bay__port--out"
                      data-wired={outgoing(n.id, i) || undefined}
                      data-armed={(draft?.from === n.id && draft?.out === i) || undefined}
                      style={{ top: HEAD_H + ROW_H / 2 + i * ROW_H - 7 }}
                      aria-label={`Output ${label} on ${n.title}`}
                      onPointerDown={(e) => startRoute(e, n, i)}
                      onClick={(e) => {
                        if (e.detail === 0) kbdOut(n, i)
                      }}
                    />
                  ))}
                </div>
              ))}

              <div className="k-bay__hint">
                drag header · drag a port to route · click a route to cut · keys: arrows move a block, Enter on an output then an input routes it
              </div>
            </div>
          </div>

          <div className="k-bay__foot">
            <span className="k-bay__status mono" role="status" aria-live="polite">
              {status || 'drag a preset onto the canvas, or a port onto a port'}
            </span>
            <span className="k-bay__legend">
              <i data-tone="accent" /> accent
              <i data-tone="lime" /> lime
              <i data-tone="ink" /> ink
            </span>
          </div>
        </div>
      </div>

      {pal && (
        <div
          className="k-bay__ghost"
          data-tone={pal.tone}
          data-over={palOver || undefined}
          aria-hidden="true"
          style={{ left: pal.x, top: pal.y, width: NODE_W, height: nodeHeight(pal) }}
        >
          <div className="k-bay__head">
            <span className="k-bay__dot" />
            <span className="k-bay__title">{pal.title}</span>
          </div>
          <div className="k-bay__rows">
            {Array.from({ length: rowsFor(pal) }).map((_, i) => (
              <div className="k-bay__row" key={i}>
                <span className="k-bay__port-label">{pal.ins?.[i] ?? ''}</span>
                <span className="k-bay__port-label k-bay__port-label--out">
                  {pal.outs?.[i] ?? ''}
                </span>
              </div>
            ))}
          </div>
          <span className="k-bay__ghost-tag mono">
            {palOver ? 'release to drop' : 'drag onto the canvas'}
          </span>
        </div>
      )}
    </div>
  )
}
