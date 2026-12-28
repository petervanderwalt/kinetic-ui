import React, { useId, useState } from 'react'
import { cx, useIndicator, tabKeys } from './motion.js'
import { ChevronRight } from './icons.jsx'

export function Segmented({ options, value, onChange, className, label = 'View' }) {
  const index = Math.max(0, options.findIndex((o) => (o.value ?? o) === value))
  const { refs, box } = useIndicator(index, [options.length])

  return (
    <div className={cx('k-seg', className)} role="tablist" aria-label={label}>
      <span
        className="k-seg__pill"
        style={{ width: box.w, transform: `translateX(${box.x}px)` }}
        aria-hidden="true"
      />
      {options.map((o, i) => {
        const val = o.value ?? o
        const text = o.label ?? o
        return (
          <button
            key={val}
            ref={(el) => (refs.current[i] = el)}
            role="tab"
            type="button"
            aria-selected={val === value}
            tabIndex={val === value ? 0 : -1}
            className="k-seg__item"
            onKeyDown={(e) => tabKeys(e, options.map((x) => x.value ?? x), value, (v) => onChange?.(v))}
            onClick={() => onChange?.(val)}
          >
            {text}
          </button>
        )
      })}
    </div>
  )
}

export function Tabs({ tabs, value, onChange, className }) {
  const index = Math.max(0, tabs.findIndex((t) => (t.value ?? t) === value))
  const { refs, box } = useIndicator(index, [tabs.length])

  return (
    <div className={cx('k-tabs', className)} role="tablist">
      {tabs.map((t, i) => {
        const val = t.value ?? t
        const text = t.label ?? t
        return (
          <button
            key={val}
            ref={(el) => (refs.current[i] = el)}
            role="tab"
            type="button"
            aria-selected={val === value}
            tabIndex={val === value ? 0 : -1}
            className="k-tabs__item"
            onKeyDown={(e) => tabKeys(e, tabs.map((x) => x.value ?? x), value, (v) => onChange?.(v))}
            onClick={() => onChange?.(val)}
          >
            {text}
          </button>
        )
      })}
      <span
        className="k-tabs__bar"
        style={{ width: box.w, transform: `translateX(${box.x}px)` }}
        aria-hidden="true"
      />
    </div>
  )
}

export function Accordion({ items, defaultOpen = 0, className }) {
  const uid = useId()
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={cx('k-accordion', className)}>
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div className="k-acc__item" key={item.title}>
            <button
              type="button"
              className="k-acc__trigger"
              aria-expanded={isOpen}
              aria-controls={`${uid}-panel-${i}`}
              onClick={() => setOpen(isOpen ? -1 : i)}
            >
              <span className="k-acc__num">{String(i + 1).padStart(2, '0')}</span>
              {item.title}
              <span className="k-acc__chev">
                <ChevronRight width={12} height={12} />
              </span>
            </button>
            <div
              className="k-acc__panel"
              id={`${uid}-panel-${i}`}
              data-open={isOpen}
              aria-hidden={!isOpen}
            >
              <div className="k-acc__inner">
                <div className="k-acc__body">{item.body}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
