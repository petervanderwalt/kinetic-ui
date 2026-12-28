import React, { useRef, useState } from 'react'
import { cx } from './motion.js'
import { Plus, Close, Arrow } from './icons.jsx'

/* ============================================================
   Boards: a kanban with drag and drop, live presence cursors,
   comment pins on a page, a draggable sticker wall and an
   orbit of tags. Movement is CSS; the hit areas are real
   buttons, so the parts stay usable with a keyboard.
   ============================================================ */

const TONE = {
  accent: 'var(--k-accent)',
  lime: 'var(--k-lime)',
  danger: 'var(--k-danger)',
  ink: 'var(--k-ink)',
}
const tone = (t) => ({ '--c': TONE[t] || TONE.accent })
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

/* ---------------- kanban ---------------- */

export const KANBAN_COLUMNS = [
  { id: 'ideas', name: 'Ideas', wip: 0 },
  { id: 'ready', name: 'Ready', wip: 3 },
  { id: 'doing', name: 'Doing', wip: 2 },
  { id: 'shipped', name: 'Shipped', wip: 0 },
]

export const KANBAN_CARDS = [
  { id: 'kb-1', col: 'ideas', title: 'Sticker peel corner', tag: 'fun', tone: 'lime', owner: 'AM', points: 2, notes: 2 },
  { id: 'kb-2', col: 'ideas', title: 'Palette recents in ⌘K', tag: 'nav', tone: 'accent', owner: 'KL', points: 3, notes: 0 },
  { id: 'kb-3', col: 'ideas', title: 'Haptic step sequencer', tag: 'sound', tone: 'danger', owner: 'JD', points: 1, notes: 5 },
  { id: 'kb-4', col: 'ideas', title: 'Grain on hover lift', tag: 'feel', tone: 'lime', owner: 'RT', points: 2, notes: 1 },
  { id: 'kb-5', col: 'ready', title: 'Donut slice lift', tag: 'chart', tone: 'accent', owner: 'RT', points: 2, notes: 1 },
  { id: 'kb-6', col: 'ready', title: 'Grid column drag', tag: 'data', tone: 'lime', owner: 'AM', points: 5, notes: 3 },
  { id: 'kb-7', col: 'doing', title: 'Cursor presence layer', tag: 'collab', tone: 'accent', owner: 'KL', points: 3, notes: 4 },
  { id: 'kb-8', col: 'shipped', title: 'Palette resolver', tag: 'theme', tone: 'lime', owner: 'JD', points: 2, notes: 0 },
  { id: 'kb-9', col: 'shipped', title: 'Type scale tokens', tag: 'type', tone: 'lime', owner: 'RT', points: 3, notes: 1 },
]

export function Kanban({ columns = KANBAN_COLUMNS, cards = KANBAN_CARDS, className }) {
  const [board, setBoard] = useState(() => {
    const out = {}
    columns.forEach((col) => {
      out[col.id] = cards.filter((card) => card.col === col.id)
    })
    return out
  })
  const [drag, setDrag] = useState(null)
  const [over, setOver] = useState(null)
  const [fresh, setFresh] = useState(null)
  const [note, setNote] = useState('')
  const seq = useRef(1)

  const reset = () => {
    setDrag(null)
    setOver(null)
  }

  const drop = (toCol, index) => {
    if (!drag) return reset()
    setBoard((b) => {
      const from = b[drag.col]
      const i = from.findIndex((card) => card.id === drag.id)
      if (i < 0) return b
      const same = drag.col === toCol
      let at = index
      if (same && at > i) at -= 1
      if (same && at === i) return b
      const next = { ...b, [drag.col]: from.filter((card) => card.id !== drag.id) }
      const target = same ? next[toCol] : [...b[toCol]]
      target.splice(clamp(at, 0, target.length), 0, from[i])
      next[toCol] = target
      return next
    })
    reset()
  }

  /* keyboard: arrows move the focused card between columns or along its column */
  const shift = (card, colId, dx, dy) => {
    const ci = columns.findIndex((c) => c.id === colId)
    const list = board[colId] || []
    const i = list.findIndex((c) => c.id === card.id)
    if (ci < 0 || i < 0) return
    if (dx) {
      const to = columns[Math.min(columns.length - 1, Math.max(0, ci + dx))]
      if (!to || to.id === colId) return
      setBoard((b) => {
        const from = b[colId].filter((c) => c.id !== card.id)
        const target = [...(b[to.id] || []), card]
        return { ...b, [colId]: from, [to.id]: target }
      })
      setNote(`${card.title} moved to ${to.name}`)
      return
    }
    if (dy) {
      const to = Math.min(list.length - 1, Math.max(0, i + dy))
      if (to === i) return
      setBoard((b) => {
        const next = [...b[colId]]
        const [item] = next.splice(i, 1)
        next.splice(to, 0, item)
        return { ...b, [colId]: next }
      })
      setNote(`${card.title} moved to position ${to + 1} in ${columns[ci].name}`)
    }
  }

  const add = (colId) => {
    const n = seq.current++
    const card = {
      id: `kb-new-${n}`,
      col: colId,
      title: n === 1 ? 'New idea' : `New idea ${n}`,
      tag: 'new',
      tone: 'accent',
      owner: 'YO',
      points: 1,
      notes: 0,
    }
    setBoard((b) => ({ ...b, [colId]: [...b[colId], card] }))
    setFresh(card.id)
  }

  return (
    <div className={cx('k-kanban', className)}>
      <div className="k-kanban__cols">
        {columns.map((col) => {
          const list = board[col.id] || []
          const full = col.wip > 0 && list.length > col.wip
          const hot = over && over.col === col.id
          return (
            <section key={col.id} className="k-kanban__col" data-over={hot || undefined}>
              <header className="k-kanban__head">
                <span className="k-kanban__name">{col.name}</span>
                <span className="k-kanban__count" data-over={(col.wip > 0 && list.length >= col.wip) || undefined}>
                  {col.wip > 0 ? `${list.length}/${col.wip}` : list.length}
                </span>
                <button
                  type="button"
                  className="k-kanban__add"
                  aria-label={`Add a card to ${col.name}`}
                  onClick={() => add(col.id)}
                >
                  <Plus width={8} height={8} />
                </button>
              </header>
              <div
                className="k-kanban__list"
                onDragOver={(e) => {
                  e.preventDefault()
                  setOver({ col: col.id, index: list.length })
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  drop(col.id, list.length)
                }}
              >
                {list.map((card, i) => (
                  <React.Fragment key={card.id}>
                    {hot && over.index === i && <span className="k-kanban__slot" aria-hidden="true" />}
                    <article
                      className="k-kanban__card"
                      style={tone(card.tone)}
                      draggable
                      tabIndex={0}
                      role="group"
                      aria-roledescription="card"
                      aria-label={`${card.title}. ${col.name}, card ${i + 1} of ${list.length}. Arrow keys move it.`}
                      data-drag={(drag && drag.id === card.id) || undefined}
                      data-fresh={fresh === card.id || undefined}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowLeft') shift(card, col.id, -1, 0)
                        else if (e.key === 'ArrowRight') shift(card, col.id, 1, 0)
                        else if (e.key === 'ArrowUp') shift(card, col.id, 0, -1)
                        else if (e.key === 'ArrowDown') shift(card, col.id, 0, 1)
                        else return
                        e.preventDefault()
                      }}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = 'move'
                        e.dataTransfer.setData('text/plain', card.id)
                        setDrag({ id: card.id, col: col.id })
                      }}
                      onDragEnd={reset}
                      onDragOver={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setOver({ col: col.id, index: i })
                      }}
                      onDrop={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        drop(col.id, i)
                      }}
                    >
                      <span className="k-kanban__card-top">
                        <span className="k-kanban__tag">{card.tag}</span>
                        <span className="k-kanban__pts">{card.points}</span>
                      </span>
                      <span className="k-kanban__title">{card.title}</span>
                      <span className="k-kanban__card-foot">
                        <i className="k-kanban__who">{card.owner}</i>
                        {card.notes ? <b className="k-kanban__notes">{card.notes}</b> : null}
                      </span>
                    </article>
                  </React.Fragment>
                ))}
                {hot && over.index >= list.length && <span className="k-kanban__slot" aria-hidden="true" />}
              </div>
              {full && <span className="k-kanban__warn">over limit</span>}
            </section>
          )
        })}
      </div>
      <span className="k-kanban__hint muted">
        Drag a card into another column, or focus a card and use the arrow keys. Ready holds 3
        cards, Doing holds 2.
      </span>
      <span className="k-sr" role="status" aria-live="polite">
        {note}
      </span>
    </div>
  )
}

/* ---------------- presence ---------------- */

export const PRESENCE_PEOPLE = [
  { id: 'p-1', name: 'Ada M.', initials: 'AM', tone: 'accent', x: 22, y: 24 },
  { id: 'p-2', name: 'Kai L.', initials: 'KL', tone: 'lime', x: 63, y: 57 },
  { id: 'p-3', name: 'Jun D.', initials: 'JD', tone: 'danger', x: 39, y: 76 },
]

export function Presence({ people = PRESENCE_PEOPLE, className }) {
  return (
    <div className={cx('k-presence', className)}>
      <div className="k-presence__screen">
        <span className="k-presence__dots" aria-hidden="true" />
        <div className="k-presence__mock" aria-hidden="true">
          <span className="k-presence__bar" style={{ width: '38%', height: 6 }} />
          <span className="k-presence__bar" style={{ width: '56%', height: 3 }} />
          <span className="k-presence__bar" style={{ width: '46%', height: 3 }} />
          <div className="k-presence__tiles">
            <i />
            <i />
            <i />
          </div>
        </div>
        <span className="k-presence__sel" aria-hidden="true">
          <b>Kai</b>
        </span>
        {people.map((p, i) => (
          <span
            key={p.id}
            className="k-presence__cursor"
            style={{ left: `${p.x}%`, top: `${p.y}%`, ...tone(p.tone), animationDelay: `${i * -1.7}s` }}
          >
            <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M1 1l3.2 8.6 1.7-3.4 3.5-1.3z"
                fill="var(--c)"
                stroke="var(--k-surface)"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </svg>
            <b>{p.name}</b>
          </span>
        ))}
      </div>
      <div className="k-presence__row">
        <span className="k-presence__avatars">
          {people.map((p) => (
            <i key={p.id} style={tone(p.tone)}>
              {p.initials}
            </i>
          ))}
        </span>
        <span className="muted">{people.length} editing the hero</span>
      </div>
    </div>
  )
}

/* ---------------- comment pins ---------------- */

export const COMMENT_THREADS = [
  {
    id: 'th-1',
    x: 58,
    y: 30,
    tone: 'accent',
    title: 'Hero spacing',
    who: 'Ada',
    initials: 'AM',
    time: '2m',
    text: 'The gap reads 18 px at 1440. Try 14 and keep the line length.',
    replies: [{ who: 'Kai', initials: 'KL', text: 'Agreed. I will push it with the type pass.' }],
    resolved: false,
  },
  {
    id: 'th-2',
    x: 27,
    y: 63,
    tone: 'lime',
    title: 'CTA colour',
    who: 'Kai',
    initials: 'KL',
    time: '9m',
    text: 'Lime on white fails AA. One step darker fixes it.',
    replies: [],
    resolved: true,
  },
]

export function CommentPins({ threads = COMMENT_THREADS, className }) {
  const [open, setOpen] = useState(threads[0].id)
  const [done, setDone] = useState(() =>
    Object.fromEntries(threads.map((t) => [t.id, Boolean(t.resolved)]))
  )
  const [reply, setReply] = useState('')
  const [extra, setExtra] = useState({})
  const active = threads.find((t) => t.id === open)

  const send = (e) => {
    e.preventDefault()
    const text = reply.trim()
    if (!text || !active) return
    setExtra((x) => ({ ...x, [active.id]: [...(x[active.id] || []), text] }))
    setReply('')
  }

  return (
    <div className={cx('k-pins', className)}>
      <div className="k-pins__board">
        <div className="k-pins__mock" aria-hidden="true">
          <span style={{ width: '52%', height: 5 }} />
          <span style={{ width: '76%', height: 3 }} />
          <span style={{ width: '64%', height: 3 }} />
          <div className="k-pins__block" />
        </div>

        {threads.map((t) => (
          <button
            key={t.id}
            type="button"
            className="k-pin"
            style={{ left: `${t.x}%`, top: `${t.y}%`, ...tone(t.tone) }}
            data-c={t.tone}
            data-open={open === t.id || undefined}
            data-done={done[t.id] || undefined}
            aria-label={`Comment: ${t.title}`}
            onClick={() => setOpen(open === t.id ? null : t.id)}
          >
            {done[t.id] ? '✓' : t.replies.length + 1}
          </button>
        ))}
      </div>

      {active && (
        <div className="k-pins__thread">
          <header className="k-pins__top">
            <span className="k-pins__title">{active.title}</span>
            <button type="button" className="k-pins__x" aria-label="Close thread" onClick={() => setOpen(null)}>
              <Close width={8} height={8} />
            </button>
          </header>
          <div className="k-pins__say">
            <i style={tone(active.tone)}>{active.initials}</i>
            <span className="k-pins__body">
              <b>
                {active.who}
                <time>{active.time}</time>
              </b>
              <p>{active.text}</p>
            </span>
          </div>
          {active.replies.map((r) => (
            <div className="k-pins__say" key={r.who}>
              <i style={tone('lime')}>{r.initials}</i>
              <span className="k-pins__body">
                <b>{r.who}</b>
                <p>{r.text}</p>
              </span>
            </div>
          ))}
          {(extra[active.id] || []).map((text, i) => (
            <div className="k-pins__say" key={`x-${i}`}>
              <i style={tone('accent')}>YO</i>
              <span className="k-pins__body">
                <b>You</b>
                <p>{text}</p>
              </span>
            </div>
          ))}
          <form className="k-pins__form" onSubmit={send}>
            <input
              className="k-pins__input"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Reply…"
              aria-label="Reply to the comment"
            />
            <button type="submit" className="k-pins__send" aria-label="Send reply">
              <Arrow width={9} height={9} />
            </button>
          </form>
          <button
            type="button"
            className="k-pins__resolve"
            data-done={done[active.id] || undefined}
            onClick={() => setDone((d) => ({ ...d, [active.id]: !d[active.id] }))}
          >
            {done[active.id] ? 'Reopen' : 'Resolve'}
          </button>
        </div>
      )}
    </div>
  )
}

/* ---------------- sticker wall ---------------- */

export const STICKERS = [
  { id: 'st-1', text: 'ship it', shape: 'burst', tone: 'lime', x: 18, y: 30, rot: -11 },
  { id: 'st-2', text: 'nope', shape: 'pill', tone: 'danger', x: 55, y: 16, rot: 7 },
  { id: 'st-3', text: 'kinetic', shape: 'blob', tone: 'accent', x: 40, y: 62, rot: -4 },
  { id: 'st-4', text: '★', shape: 'star', tone: 'accent', x: 76, y: 44, rot: 13 },
  { id: 'st-5', text: 'do it\nagain', shape: 'tag', tone: 'lime', x: 72, y: 74, rot: -15 },
  { id: 'st-6', text: 'beta', shape: 'pill', tone: 'accent', x: 12, y: 70, rot: 9 },
]

export function StickerWall({ stickers = STICKERS, className }) {
  const [items, setItems] = useState(stickers)
  const boardRef = useRef(null)
  const drag = useRef(null)
  const tap = useRef({ id: null, at: 0 })

  const turn = (id) =>
    setItems((list) => list.map((s) => (s.id === id ? { ...s, rot: s.rot + 25, top: true } : s)))

  const nudge = (id, dx, dy) =>
    setItems((list) =>
      list.map((s) =>
        s.id === id ? { ...s, x: clamp(s.x + dx, 6, 90), y: clamp(s.y + dy, 8, 84), top: true } : s
      )
    )

  const onDown = (e, item) => {
    // pointer capture moves the click to the board, so a second tap
    // in the same spot is the double-click that turns the sticker
    const now = Date.now()
    if (tap.current.id === item.id && now - tap.current.at < 340) {
      tap.current = { id: null, at: 0 }
      turn(item.id)
      return
    }
    tap.current = { id: item.id, at: now }
    const r = boardRef.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 100
    const y = ((e.clientY - r.top) / r.height) * 100
    drag.current = { id: item.id, ox: x - item.x, oy: y - item.y }
    boardRef.current.setPointerCapture(e.pointerId)
    setItems((list) => list.map((s) => ({ ...s, top: s.id === item.id })))
  }

  const onMove = (e) => {
    if (!drag.current) return
    const r = boardRef.current.getBoundingClientRect()
    const x = clamp(((e.clientX - r.left) / r.width) * 100 - drag.current.ox, 6, 90)
    const y = clamp(((e.clientY - r.top) / r.height) * 100 - drag.current.oy, 8, 84)
    setItems((list) => list.map((s) => (s.id === drag.current.id ? { ...s, x, y } : s)))
  }

  const onUp = () => {
    drag.current = null
  }

  return (
    <div
      className={cx('k-stickwall', className)}
      ref={boardRef}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <span className="k-stickwall__pin" aria-hidden="true" />
      {items.map((s) => (
        <button
          key={s.id}
          type="button"
          className="k-stick"
          data-c={s.tone}
          data-shape={s.shape}
          data-top={s.top || undefined}
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            '--rot': `${s.rot}deg`,
            ...tone(s.tone),
          }}
          onPointerDown={(e) => onDown(e, s)}
          onClick={(e) => {
            if (e.detail === 0) turn(s.id)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') nudge(s.id, -3, 0)
            else if (e.key === 'ArrowRight') nudge(s.id, 3, 0)
            else if (e.key === 'ArrowUp') nudge(s.id, 0, -3)
            else if (e.key === 'ArrowDown') nudge(s.id, 0, 3)
            else return
            e.preventDefault()
          }}
          aria-label={`${s.text.replace('\n', ' ')} sticker. Arrow keys move it, Enter turns it.`}
          title="Drag to move, double-click to turn"
        >
          <span>{s.text}</span>
        </button>
      ))}
      <span className="k-stickwall__hint">drag · double-click to turn · arrows and Enter work too</span>
    </div>
  )
}

/* ---------------- orbit ---------------- */

export const ORBIT_TAGS = [
  'spring',
  'grain',
  'jolt',
  'haptic',
  'dither',
  'sheen',
  'radius',
  'weight',
  'ease',
  'glow',
]

export function OrbitCloud({ tags = ORBIT_TAGS, className }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [pick, setPick] = useState(null)

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    setTilt({
      x: ((e.clientX - r.left) / r.width - 0.5) * 22,
      y: ((e.clientY - r.top) / r.height - 0.5) * -18,
    })
  }

  return (
    <div
      className={cx('k-orbit', className)}
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div
        className="k-orbit__stage"
        style={{ transform: `perspective(460px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)` }}
      >
        <span className="k-orbit__ring" aria-hidden="true" />
        <span className="k-orbit__ring k-orbit__ring--in" aria-hidden="true" />
        <span className="k-orbit__core">
          <b>{pick || 'vibe'}</b>
          <i>{pick ? `${6 + pick.length} uses` : 'pick a tag'}</i>
        </span>
        <span className="k-orbit__spin">
          {tags.map((tag, i) => (
            <span
              key={tag}
              className="k-orbit__tag"
              style={{ '--a': `${(360 / tags.length) * i}deg` }}
            >
              <button
                type="button"
                className="k-orbit__inner"
                data-pick={pick === tag || undefined}
                onClick={() => setPick(pick === tag ? null : tag)}
              >
                {tag}
              </button>
            </span>
          ))}
        </span>
      </div>
      <span className="k-orbit__readout mono">
        {pick ? `${pick} · ${6 + pick.length} uses · last 2m` : '10 tags in orbit · hover to hold'}
      </span>
    </div>
  )
}
