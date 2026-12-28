import React, { useState } from 'react'
import { cx } from './motion.js'
import { Bell, Check, Close } from './icons.jsx'

export const NOTIFS = [
  { id: 1, title: 'Build 48 ready', text: 'Edge fra1 · 312 ms', time: '2m', unread: true },
  { id: 2, title: 'New comment', text: 'Ava on Orbit sync', time: '14m', unread: true },
  { id: 3, title: 'Quota warning', text: '82% of monthly', time: '1h', unread: false },
]

export function NotificationCenter({ items = NOTIFS, className }) {
  const [list, setList] = useState(items)
  const unread = list.filter((n) => n.unread).length

  const markAll = () => setList((l) => l.map((n) => ({ ...n, unread: false })))
  const remove = (id) => setList((l) => l.filter((n) => n.id !== id))

  return (
    <div className={cx('k-notif', className)}>
      <div className="k-notif__head">
        <span className="k-notif__title">
          <Bell width={12} height={12} /> Notifications
        </span>
        <span className="k-notif__count" data-has={unread > 0 || undefined}>
          {unread}
        </span>
        <button type="button" className="k-notif__mark" onClick={markAll}>
          mark all read
        </button>
      </div>
      <div className="k-notif__list">
        {list.map((n) => (
          <div key={n.id} className="k-notif__item" data-unread={n.unread || undefined}>
            <span className="k-notif__dot" />
            <div className="k-notif__body">
              <span className="k-notif__h">{n.title}</span>
              <span className="k-notif__t">{n.text}</span>
            </div>
            <span className="k-notif__time mono">{n.time}</span>
            <button type="button" className="k-notif__kill" onClick={() => remove(n.id)} aria-label="Dismiss">
              <Close width={10} height={10} />
            </button>
          </div>
        ))}
        {!list.length && <span className="k-notif__empty">all clear</span>}
      </div>
    </div>
  )
}
