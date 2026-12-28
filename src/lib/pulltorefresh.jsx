import React, { useRef, useState } from 'react'
import { cx } from './motion.js'

export function PullToRefresh({ onRefresh, children, className }) {
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const start = useRef(0)
  const wrap = useRef(null)

  const onTouchStart = (e) => {
    if (wrap.current && wrap.current.scrollTop === 0) start.current = e.touches[0].clientY
  }
  const onTouchMove = (e) => {
    if (!start.current) return
    const d = e.touches[0].clientY - start.current
    if (d > 0) setPull(Math.min(72, d * 0.6))
  }
  const onTouchEnd = async () => {
    if (pull > 50) {
      setRefreshing(true)
      setPull(56)
      await (onRefresh?.() || new Promise((r) => setTimeout(r, 900)))
      setRefreshing(false)
    }
    setPull(0)
    start.current = 0
  }

  return (
    <div
      ref={wrap}
      className={cx('k-ptr', className)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="k-ptr__indicator" style={{ height: pull }} data-refreshing={refreshing || undefined}>
        <span className="k-ptr__spinner" />
      </div>
      {children}
    </div>
  )
}
