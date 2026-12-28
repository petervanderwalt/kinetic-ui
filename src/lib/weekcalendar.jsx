import React from 'react'
import { cx } from './motion.js'

export const WEEK_EVENTS = [
  { day: 1, title: 'Standup', time: '09:00' },
  { day: 3, title: 'Review', time: '14:00' },
  { day: 5, title: 'Ship', time: '16:00' },
]

export function WeekCalendar({ events = WEEK_EVENTS, className }) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return (
    <div className={cx('k-weekcal', className)}>
      {days.map((d, i) => (
        <div key={d} className="k-weekcal__col">
          <span className="k-weekcal__head">{d}</span>
          {events.filter((e) => e.day === i).map((e, j) => (
            <span key={j} className="k-weekcal__evt">{e.time} {e.title}</span>
          ))}
        </div>
      ))}
    </div>
  )
}
