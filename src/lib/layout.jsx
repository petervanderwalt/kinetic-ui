import React, { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from './motion.js'

/* ============================================================
   Layout parts: resizable split pane, virtual list, masonry.
   ============================================================ */

export function SplitPane({
  direction = 'horizontal',
  sizes: given,
  defaultSizes = [50, 50],
  min = 12,
  onResize,
  className,
  children,
}) {
  const [sizes, setSizes] = useState(given || defaultSizes)
  const wrap = useRef(null)
  const dragging = useRef(null)

  const start = (i, e) => {
    e.preventDefault()
    dragging.current = { i, start: direction === 'horizontal' ? e.clientX : e.clientY, sizes: [...sizes] }
    document.addEventListener('mousemove', move)
    document.addEventListener('mouseup', end)
  }

  const move = (e) => {
    const d = dragging.current
    if (!d || !wrap.current) return
    const rect = wrap.current.getBoundingClientRect()
    const total = direction === 'horizontal' ? rect.width : rect.height
    const delta = ((direction === 'horizontal' ? e.clientX : e.clientY) - d.start) / total * 100
    const next = [...d.sizes]
    next[d.i] = Math.max(min, d.sizes[d.i] + delta)
    next[d.i + 1] = Math.max(min, d.sizes[d.i + 1] - delta)
    const sum = next.reduce((a, b) => a + b, 0)
    const norm = next.map((v) => (v / sum) * 100)
    setSizes(norm)
    onResize?.(norm)
  }

  const end = () => {
    dragging.current = null
    document.removeEventListener('mousemove', move)
    document.removeEventListener('mouseup', end)
  }

  const kids = React.Children.toArray(children)
  const isH = direction === 'horizontal'

  return (
    <div ref={wrap} className={cx('k-split', className)} data-dir={isH ? 'h' : 'v'}>
      {kids.map((c, i) => (
        <React.Fragment key={i}>
          <div className="k-split__pane" style={{ [isH ? 'width' : 'height']: `${sizes[i]}%` }}>
            {c}
          </div>
          {i < kids.length - 1 && (
            <div
              className="k-split__handle"
              onMouseDown={(e) => start(i, e)}
              role="separator"
              aria-orientation={isH ? 'vertical' : 'horizontal'}
              tabIndex={0}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

export function VirtualList({
  items = [],
  itemHeight = 28,
  height = 220,
  renderItem,
  overscan = 4,
  className,
}) {
  const [scrollTop, setScrollTop] = useState(0)
  const ref = useRef(null)
  const total = items.length * itemHeight
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
  const visible = Math.ceil(height / itemHeight) + overscan * 2
  const end = Math.min(items.length, start + visible)

  return (
    <div
      ref={ref}
      className={cx('k-vlist', className)}
      style={{ height }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ height: total, position: 'relative' }}>
        {items.slice(start, end).map((item, i) => (
          <div
            key={start + i}
            style={{
              position: 'absolute',
              top: (start + i) * itemHeight,
              left: 0,
              right: 0,
              height: itemHeight,
            }}
          >
            {renderItem ? renderItem(item, start + i) : String(item)}
          </div>
        ))}
      </div>
    </div>
  )
}

export const MASONRY_ITEMS = [
  { h: 92, label: 'mesh cover' },
  { h: 56, label: 'tokens' },
  { h: 120, label: 'route bay' },
  { h: 70, label: 'palette' },
  { h: 88, label: 'gauge' },
  { h: 48, label: 'badge' },
  { h: 104, label: 'kanban' },
  { h: 62, label: 'chart' },
]

export function MasonryGrid({ items = MASONRY_ITEMS, columns = 3, gap = 8, className }) {
  const cols = Array.from({ length: columns }, () => [])
  items.forEach((it, i) => {
    let target = 0
    let minH = Infinity
    cols.forEach((col, idx) => {
      const h = col.reduce((s, x) => s + x.h, 0)
      if (h < minH) {
        minH = h
        target = idx
      }
    })
    cols[target].push({ ...it, i })
  })
  return (
    <div className={cx('k-masonry', className)} style={{ '--cols': columns, '--gap': `${gap}px` }}>
      {cols.map((col, ci) => (
        <div className="k-masonry__col" key={ci}>
          {col.map((it) => (
            <div key={it.i} className="k-masonry__item" style={{ height: it.h }}>
              {it.label}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
