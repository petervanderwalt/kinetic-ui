import React, { useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Plus, Close, Check, Sparkle } from './icons.jsx'

/* ============================================================
   Form parts: dropzone with progress, tag input, one-time
   code field, password meter and a star rating.
   ============================================================ */

const UploadIcon = (p) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
  </svg>
)

export function Dropzone({ onFiles, accept = 'png, jpg, svg, pdf', max = 5, className }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const [files, setFiles] = useState([
    { id: 1, name: 'texture-deck.png', size: '412 kB', pct: 100 },
    { id: 2, name: 'toolbar.spec.pdf', size: '88 kB', pct: 64 },
  ])
  const id = useRef(3)

  useEffect(() => {
    const id2 = setInterval(() => {
      setFiles((all) =>
        all.map((f) => (f.pct < 100 ? { ...f, pct: Math.min(100, f.pct + 7) } : f))
      )
    }, 420)
    return () => clearInterval(id2)
  }, [])

  const add = (list) => {
    const next = Array.from(list || []).slice(0, max)
    if (!next.length) return
    const mapped = next.map((f) => ({
      id: (id.current += 1),
      name: f.name,
      size: f.size ? `${Math.round(f.size / 1024)} kB` : '—',
      pct: 4,
    }))
    setFiles((all) => [...all, ...mapped].slice(0, max))
    onFiles?.(next)
  }

  return (
    <div className={cx('k-drop', className)}>
      <label
        className="k-drop__zone"
        data-over={over || undefined}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          add(e.dataTransfer.files)
        }}
      >
        <input
          ref={input}
          type="file"
          multiple
          className="k-drop__input"
          accept={accept.split(',').map((s) => s.trim()).join(',')}
          onChange={(e) => add(e.target.files)}
        />
        <span className="k-drop__icon">
          <UploadIcon />
        </span>
        <span className="k-drop__title">Drop files or click to browse</span>
        <span className="k-drop__hint mono">{accept} · up to {max}</span>
        <span className="k-drop__sweep" aria-hidden="true" />
      </label>

      <div className="k-drop__list">
        {files.map((f) => (
          <div className="k-drop__file" key={f.id} data-done={f.pct >= 100 || undefined}>
            <span className="k-drop__ext mono">{f.name.split('.').pop().slice(0, 3)}</span>
            <span className="k-drop__meta">
              <span className="k-drop__name">{f.name}</span>
              <span className="k-drop__track">
                <i style={{ width: `${f.pct}%` }} />
              </span>
            </span>
            <span className="k-drop__size mono">{f.pct >= 100 ? f.size : `${f.pct}%`}</span>
            <button
              type="button"
              className="k-drop__kill"
              onClick={() => setFiles((all) => all.filter((x) => x.id !== f.id))}
              aria-label={`Remove ${f.name}`}
            >
              {f.pct >= 100 ? <Check width={11} height={11} /> : <Close width={11} height={11} />}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export const TAG_SUGGEST = ['design', 'system', 'motion', 'dense', 'tokens', 'font', 'palette', 'contrast']

export function TagInput({
  tags: given,
  onChange,
  suggestions = TAG_SUGGEST,
  placeholder = 'Add a tag…',
  className,
}) {
  const [inner, setInner] = useState(['motion', 'tokens'])
  const tags = given || inner
  const [draft, setDraft] = useState('')
  const [focus, setFocus] = useState(false)
  const field = useRef(null)

  const set = (next) => {
    if (!given) setInner(next)
    onChange?.(next)
  }

  const add = (raw) => {
    const v = String(raw || '').trim().toLowerCase()
    if (!v || tags.includes(v)) return
    set([...tags, v])
    setDraft('')
  }

  const options = suggestions
    .filter((s) => !tags.includes(s))
    .filter((s) => !draft || s.includes(draft.toLowerCase()))
    .slice(0, 5)

  return (
    <div className={cx('k-tags', className)}>
      <div
        className="k-tags__box"
        data-focus={focus || undefined}
        onClick={() => field.current?.focus()}
      >
        {tags.map((t) => (
          <span className="k-tags__tag" key={t}>
            {t}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                set(tags.filter((x) => x !== t))
              }}
              aria-label={`Remove ${t}`}
            >
              <Close width={9} height={9} />
            </button>
          </span>
        ))}
        <input
          ref={field}
          className="k-tags__input"
          value={draft}
          placeholder={tags.length ? '' : placeholder}
          onFocus={() => setFocus(true)}
          onBlur={() => {
            setFocus(false)
            if (draft) add(draft)
          }}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              add(draft)
            }
            if (e.key === 'Backspace' && !draft && tags.length) set(tags.slice(0, -1))
          }}
        />
      </div>
      <div className="k-tags__suggest">
        {options.map((s) => (
          <button key={s} type="button" className="k-tags__sug" onClick={() => add(s)}>
            <Plus width={9} height={9} />
            {s}
          </button>
        ))}
        {!options.length && <span className="muted">all tags used</span>}
      </div>
    </div>
  )
}

export function OtpField({ length = 6, value, onChange, className }) {
  const [digits, setDigits] = useState(() => (value || '402193').split('').slice(0, length))
  const refs = useRef([])
  const current = value ? value.split('') : digits

  const set = (list) => {
    if (!value) setDigits(list)
    onChange?.(list.join(''))
  }

  const put = (i, raw) => {
    const clean = raw.replace(/\D/g, '')
    if (!clean) {
      const next = [...current]
      next[i] = ''
      set(next)
      return
    }
    const next = [...current]
    clean.split('').forEach((ch, k) => {
      if (i + k < length) next[i + k] = ch
    })
    set(next)
    const to = Math.min(length - 1, i + clean.length)
    refs.current[to]?.focus()
  }

  const done = current.filter(Boolean).length === length

  return (
    <div className={cx('k-otp', className)}>
      <div className="k-otp__row">
        {Array.from({ length }).map((_, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            className="k-otp__cell"
            inputMode="numeric"
            maxLength={1}
            value={current[i] || ''}
            aria-label={`Digit ${i + 1}`}
            onChange={(e) => put(i, e.target.value)}
            onPaste={(e) => {
              e.preventDefault()
              put(i, e.clipboardData.getData('text'))
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && !current[i] && i > 0) refs.current[i - 1]?.focus()
              if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
              if (e.key === 'ArrowRight' && i < length - 1) refs.current[i + 1]?.focus()
            }}
          />
        ))}
      </div>
      <div className="k-otp__foot">
        <span className="k-otp__state" data-done={done || undefined}>
          {done ? <Check width={10} height={10} /> : <Sparkle width={10} height={10} />}
          {done
            ? 'code complete'
            : `${length - current.filter(Boolean).length} digit${
                length - current.filter(Boolean).length === 1 ? '' : 's'
              } left`}
        </span>
        <span className="mono muted">email sent 14s ago</span>
      </div>
    </div>
  )
}

export function PasswordMeter({ defaultValue = 'K1netic!', onChange, className }) {
  const [value, setValue] = useState(defaultValue)
  const score = [
    value.length >= 8,
    /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ].filter(Boolean).length
  const names = ['weak', 'weak', 'fair', 'good', 'strong']

  return (
    <div className={cx('k-pass', className)}>
      <div className="k-pass__field">
        <input
          type="text"
          className="k-input"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            onChange?.(e.target.value)
          }}
          aria-label="Password"
          spellCheck={false}
        />
        <span className="k-pass__badge" data-score={score}>
          {names[score]}
        </span>
      </div>
      <div className="k-pass__bars">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} data-on={i < score || undefined} data-score={score} />
        ))}
      </div>
      <div className="k-pass__rules">
        {[
          ['8+ chars', value.length >= 8],
          ['upper', /[A-Z]/.test(value)],
          ['number', /\d/.test(value)],
          ['symbol', /[^A-Za-z0-9]/.test(value)],
        ].map(([label, ok]) => (
          <span key={label} className="k-pass__rule" data-ok={ok || undefined}>
            <i>{ok ? <Check width={8} height={8} /> : null}</i>
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function Rating({ value = 4, max = 5, onChange, label = 'Rating', className }) {
  const [hover, setHover] = useState(0)
  const [picked, setPicked] = useState(value)
  const live = value ?? picked
  const shown = hover || live
  return (
    <div className={cx('k-rate', className)}>
      <div className="k-rate__stars" onPointerLeave={() => setHover(0)} role="radiogroup" aria-label={label}>
        {Array.from({ length: max }).map((_, i) => {
          const n = i + 1
          return (
            <button
              key={n}
              type="button"
              className="k-rate__star"
              data-on={n <= shown || undefined}
              data-pop={n === shown || undefined}
              onPointerEnter={() => setHover(n)}
              onClick={() => {
                setPicked(n)
                onChange?.(n)
              }}
              aria-label={`${n} of ${max}`}
              role="radio"
              aria-checked={n === live}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                <path d="M12 3.4l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.7l6-.8z" />
              </svg>
            </button>
          )
        })}
      </div>
      <span className="k-rate__val mono">
        {shown.toFixed(1)} <i>/ {max}</i>
      </span>
    </div>
  )
}
