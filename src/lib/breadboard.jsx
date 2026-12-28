import React, { useState } from 'react'
import { cx } from './motion.js'

const TOOLS = ['led', 'resistor', 'wire']

export function Breadboard({ rows = 5, cols = 10, className }) {
  const [tool, setTool] = useState('led')
  const [power, setPower] = useState(false)
  const [parts, setParts] = useState({})
  const key = (r, c) => `${r}-${c}`
  const cycle = (r, c) => {
    const k = key(r, c)
    setParts((p) => {
      const next = { ...p }
      if (!next[k]) next[k] = tool
      else {
        const i = TOOLS.indexOf(next[k])
        const ni = (i + 1) % (TOOLS.length + 1)
        if (ni === TOOLS.length) delete next[k]
        else next[k] = TOOLS[ni]
      }
      return next
    })
  }
  const clear = () => setParts({})
  const cells = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ r, c })
  return (
    <div className={cx('k-bread', className)}>
      <div className="k-bread__toolbar">
        <div className="k-bread__tools">
          {TOOLS.map((t) => (
            <button key={t} type="button" className="k-bread__btn" data-active={tool === t || undefined} onClick={() => setTool(t)}>
              {t}
            </button>
          ))}
        </div>
        <button type="button" className="k-bread__btn" onClick={() => setPower((v) => !v)} data-on={power || undefined}>
          Power: {power ? 'ON' : 'OFF'}
        </button>
        <button type="button" className="k-bread__btn" onClick={clear}>Clear</button>
      </div>
      <div className="k-bread__grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {cells.map((cell) => {
          const k = key(cell.r, cell.c)
          const part = parts[k]
          return (
            <button
              key={k}
              type="button"
              className="k-bread__hole"
              data-part={part}
              data-lit={part === 'led' && power || undefined}
              onClick={() => cycle(cell.r, cell.c)}
              aria-label={`Hole ${cell.r + 1},${cell.c + 1}${part ? `: ${part}` : ''}`}
            />
          )
        })}
      </div>
      <span className="k-bread__hint">click a hole to place · click again to cycle · led lights when power on</span>
    </div>
  )
}