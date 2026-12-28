import React from 'react'
import { cx } from './motion.js'

export const GANTT_TASKS = [
  { name: 'Design', start: 0, span: 3 },
  { name: 'Build', start: 2, span: 4 },
  { name: 'Test', start: 5, span: 2 },
]

export function Gantt({ tasks = GANTT_TASKS, weeks = 8, className }) {
  return (
    <div className={cx('k-gantt', className)}>
      {tasks.map((t, i) => (
        <div key={i} className="k-gantt__row">
          <span className="k-gantt__name">{t.name}</span>
          <div className="k-gantt__track">
            <div
              className="k-gantt__bar"
              style={{ left: `${(t.start / weeks) * 100}%`, width: `${(t.span / weeks) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
