import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'

export const MENTION_PEOPLE = [
  { id: 'am', name: 'Ava M.', handle: 'ava' },
  { id: 'kl', name: 'Kai L.', handle: 'kai' },
  { id: 'jd', name: 'Jules D.', handle: 'jules' },
  { id: 'rt', name: 'Rae T.', handle: 'rae' },
]

export function MentionInput({ people = MENTION_PEOPLE, value, onChange, placeholder = 'Write a note… use @ to mention', className }) {
  const [text, setText] = useState(value || 'Hey @ava, can you check the rail?')
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const ta = useRef(null)

  const live = value ?? text

  const set = (v) => {
    if (value === undefined) setText(v)
    onChange?.(v)
  }

  const filtered = people.filter((p) =>
    p.handle.toLowerCase().includes(query.toLowerCase()) ||
    p.name.toLowerCase().includes(query.toLowerCase())
  )

  const onChangeTA = (e) => {
    const v = e.target.value
    set(v)
    const pos = e.target.selectionStart
    const before = v.slice(0, pos)
    const m = before.match(/@(\w*)$/)
    if (m) {
      setQuery(m[1])
      setOpen(true)
      setActive(0)
    } else {
      setOpen(false)
    }
  }

  const insert = (p) => {
    const pos = ta.current.selectionStart
    const before = live.slice(0, pos)
    const after = live.slice(pos)
    const idx = before.lastIndexOf('@')
    const next = before.slice(0, idx) + `@${p.handle} ` + after
    set(next)
    setOpen(false)
    setTimeout(() => ta.current?.focus(), 0)
  }

  return (
    <div className={cx('k-mention', className)}>
      <textarea
        ref={ta}
        className="k-mention__ta"
        value={live}
        onChange={onChangeTA}
        placeholder={placeholder}
        rows={3}
      />
      {open && filtered.length > 0 && (
        <div className="k-mention__pop">
          {filtered.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="k-mention__opt"
              data-active={i === active || undefined}
              onMouseEnter={() => setActive(i)}
              onClick={() => insert(p)}
            >
              <span className="k-mention__av">{p.name.slice(0, 2).toUpperCase()}</span>
              <span>{p.name}</span>
              <span className="k-mention__handle">@{p.handle}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
