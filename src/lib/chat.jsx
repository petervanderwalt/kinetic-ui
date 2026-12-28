import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cx } from './motion.js'
import { Sparkle, Arrow, Plus, Check, Close, ChevronRight } from './icons.jsx'

/* ============================================================
   AI chat parts. Thread, message, composer, tool call,
   reasoning trace, suggestions, citations, typing, tokens.
   ============================================================ */

export function ChatThread({
  title = 'Assistant',
  meta,
  right,
  children,
  className,
  scroll = true,
  footer,
}) {
  return (
    <div className={cx('k-chat', className)}>
      <div className="k-chat__head">
        <span className="k-chat__mark">
          <Sparkle width={12} height={12} />
        </span>
        <span className="k-chat__title">{title}</span>
        {meta && <span className="k-chat__meta">{meta}</span>}
        {right && <span className="k-chat__right">{right}</span>}
      </div>
      <div className={cx('k-chat__body', scroll && 'k-chat__body--scroll')}>{children}</div>
      {footer && <div className="k-chat__foot">{footer}</div>}
    </div>
  )
}

export function ChatMessage({
  role = 'assistant',
  name,
  time,
  avatar,
  actions,
  streaming = false,
  children,
  className,
}) {
  const initials = name ? name.slice(0, 1).toUpperCase() : role === 'user' ? 'Y' : ''
  return (
    <article className={cx('k-msg', `k-msg--${role}`, className)}>
      <span className={cx('k-msg__avatar', `k-msg__avatar--${role}`)}>
        {avatar || (role === 'assistant' ? <Sparkle width={11} height={11} /> : initials)}
      </span>
      <div className="k-msg__main">
        <div className="k-msg__meta">
          <span className="k-msg__name">{name || (role === 'user' ? 'You' : 'Kinetic')}</span>
          {time && <span className="k-msg__time">{time}</span>}
        </div>
        <div className="k-msg__text">
          {children}
          {streaming && <span className="k-caret" aria-hidden="true" />}
        </div>
        {actions && <div className="k-msg__actions">{actions}</div>}
      </div>
    </article>
  )
}

export function Composer({
  value = '',
  onChange,
  onSend,
  onStop,
  busy = false,
  placeholder = 'Ask anything…',
  model = 'Kinetic 4',
  onModel,
  tokens,
  limit = 128000,
  hint = true,
  className,
}) {
  const taRef = useRef(null)

  useLayoutEffect(() => {
    const el = taRef.current
    if (!el) return
    el.style.height = '0px'
    el.style.height = Math.min(el.scrollHeight, 116) + 'px'
  }, [value])

  const canSend = Boolean(value.trim()) && !busy
  const pct = tokens ? Math.min(100, Math.round((tokens / limit) * 100)) : 0

  return (
    <div className={cx('k-composer', className)} data-busy={busy}>
      <textarea
        ref={taRef}
        className="k-composer__input"
        rows={1}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            if (canSend) onSend?.(value)
          }
        }}
      />
      <div className="k-composer__bar">
        <button type="button" className="k-composer__tool" aria-label="Attach">
          <Plus width={12} height={12} />
        </button>
        <button
          type="button"
          className="k-composer__model"
          onClick={() => onModel?.()}
          aria-label="Change model"
        >
          <span className="k-composer__modeldot" />
          {model}
          <ChevronRight width={10} height={10} />
        </button>
        <span className="k-composer__grow" />
        {tokens != null && (
          <span className="k-composer__tokens" data-warn={pct > 80}>
            <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
              <circle cx="10" cy="10" r="7.2" className="k-composer__ring" />
              <circle
                cx="10"
                cy="10"
                r="7.2"
                className="k-composer__ringval"
                strokeDasharray={`${(pct / 100) * 45.2} 45.2`}
              />
            </svg>
            {pct}%
          </span>
        )}
        {busy ? (
          <button type="button" className="k-composer__send" onClick={onStop} aria-label="Stop">
            <span className="k-composer__stop" />
          </button>
        ) : (
          <button
            type="button"
            className="k-composer__send"
            disabled={!canSend}
            onClick={() => onSend?.(value)}
            aria-label="Send"
          >
            <Arrow width={13} height={13} />
          </button>
        )}
      </div>
      {hint && (
        <div className="k-composer__hint">
          <span>
            <kbd className="k-kbd">Enter</kbd> to send
          </span>
          <span>
            <kbd className="k-kbd">/</kbd> commands
          </span>
          <span className="k-composer__hintsp" />
          <span>Shift + Enter for a new line</span>
        </div>
      )}
    </div>
  )
}

const TOOL_ICON = {
  running: <span className="k-tool__spin" />,
  done: <Check width={10} height={10} />,
  error: <Close width={10} height={10} />,
}

export function ToolCall({
  name = 'search_docs',
  status = 'done',
  duration,
  args,
  result,
  defaultOpen = false,
  className,
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div
      className={cx('k-tool', className)}
      data-status={status}
      data-open={open || undefined}
    >
      <button
        type="button"
        className="k-tool__head"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="k-tool__state" data-status={status}>
          {TOOL_ICON[status] || TOOL_ICON.done}
        </span>
        <code className="k-tool__name">{name}</code>
        <span className="k-tool__hint">
          {status === 'running' ? 'running' : status === 'error' ? 'failed' : 'done'}
        </span>
        {duration && <span className="k-tool__dur">{duration}</span>}
        <span className="k-tool__chev">
          <ChevronRight width={10} height={10} />
        </span>
      </button>
      <div className="k-tool__panel">
        <div className="k-tool__inner">
          {args && (
            <div className="k-tool__block">
              <span className="k-tool__key">args</span>
              <pre className="k-tool__code">{args}</pre>
            </div>
          )}
          {result && (
            <div className="k-tool__block">
              <span className="k-tool__key">result</span>
              <pre className="k-tool__code">{result}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function Reasoning({ steps = [], label = 'Reasoning', total }) {
  const sum = total || steps.reduce((a, s) => a + (s.ms || 0), 0)
  return (
    <div className="k-reason">
      <div className="k-reason__head">
        <span className="k-reason__pulse" />
        <span className="k-reason__label">{label}</span>
        <span className="k-reason__total">{sum} ms</span>
      </div>
      <ol className="k-reason__list">
        {steps.map((s, i) => (
          <li
            key={i}
            className={cx('k-reason__step', s.active && 'is-active', s.done && 'is-done')}
          >
            <span className="k-reason__dot" />
            <span className="k-reason__text">{s.text}</span>
            {s.ms != null && <span className="k-reason__ms">{s.ms}ms</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Suggest({ items = [], title = 'Try', onPick, className }) {
  return (
    <div className={cx('k-suggest', className)}>
      {title && <span className="k-suggest__title">{title}</span>}
      <div className="k-suggest__row">
        {items.map((it) => (
          <button
            key={it}
            type="button"
            className="k-suggest__chip"
            onClick={() => onPick?.(it)}
          >
            {it}
            <Arrow width={9} height={9} />
          </button>
        ))}
      </div>
    </div>
  )
}

export function Citation({ n, source, href = '#' }) {
  return (
    <a className="k-cite" href={href} data-tip={source}>
      <span>{n}</span>
    </a>
  )
}

export function TypingDots({ label }) {
  return (
    <span className="k-typing" role="status" aria-label={label || 'Thinking'}>
      <i />
      <i />
      <i />
    </span>
  )
}

export function TokenMeter({ used = 0, total = 128000, label = 'Context' }) {
  const pct = Math.min(100, Math.round((used / total) * 100))
  return (
    <div className="k-tokens" data-warn={pct > 80}>
      <div className="k-tokens__row">
        <span className="k-tokens__label">{label}</span>
        <span className="k-tokens__num">
          {used.toLocaleString()} / {total.toLocaleString()}
        </span>
      </div>
      <div className="k-tokens__track">
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
