import React, { useState } from 'react'
import { cx } from './motion.js'

export const DRAG_ITEMS = ['Alpha', 'Bravo', 'Charlie', 'Delta']

export function DragList({ items = DRAG_ITEMS, className }) {
  const [list, setList] = useState(items)
  const [drag, setDrag] = useState(null)
  const onDragStart = (i) => setDrag(i)
  const onDragOver = (e, i) => {
    e.preventDefault()
    if (drag === null || drag === i) return
    const next = [...list]
    const [moved] = next.splice(drag, 1)
    next.splice(i, 0, moved)
    setDrag(i)
    setList(next)
  }
  const onDragEnd = () => setDrag(null)
  return (
    <ul className={cx('k-draglist', className)}>
      {list.map((it, i) => (
        <li
          key={it}
          draggable
          onDragStart={() => onDragStart(i)}
          onDragOver={(e) => onDragOver(e, i)}
          onDragEnd={onDragEnd}
          className={drag === i ? 'is-dragging' : ''}
        >
          {it}
        </li>
      ))}
    </ul>
  )
}
