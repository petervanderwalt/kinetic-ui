import React, { useState } from 'react'
import { cx } from './motion.js'

const GATES = [
  { name: 'AND', fn: (a, b) => a && b },
  { name: 'OR', fn: (a, b) => a || b },
  { name: 'NAND', fn: (a, b) => !(a && b) },
  { name: 'NOR', fn: (a, b) => !(a || b) },
  { name: 'XOR', fn: (a, b) => a !== b },
  { name: 'XNOR', fn: (a, b) => a === b },
]

export function LogicGates({ className }) {
  const [a, setA] = useState(false)
  const [b, setB] = useState(true)
  const [notA, setNotA] = useState(false)
  const av = notA ? !a : a
  return (
    <div className={cx('k-gates', className)}>
      <div className="k-gates__inputs">
        <button type="button" onClick={() => setA((v) => !v)} data-on={a || undefined} aria-pressed={a}>A</button>
        <button type="button" onClick={() => setB((v) => !v)} data-on={b || undefined} aria-pressed={b}>B</button>
        <button type="button" onClick={() => setNotA((v) => !v)} data-on={notA || undefined} aria-pressed={notA}>NOT A</button>
      </div>
      <div className="k-gates__outputs">
        {GATES.map((g) => (
          <span key={g.name} data-on={g.fn(av, b) || undefined} className="k-gates__out">
            {g.name}: {g.fn(av, b) ? 1 : 0}
          </span>
        ))}
      </div>
      <div className="k-gates__truth" role="table" aria-label="Truth table">
        <div className="k-gates__truthhead">A B │ AND OR XOR</div>
        {[[false, false], [false, true], [true, false], [true, true]].map(([x, y]) => (
          <div key={`${x}${y}`} className="k-gates__truthrow" data-active={x === av && y === b || undefined}>
            {x ? 1 : 0} {y ? 1 : 0} │ {x && y ? 1 : 0} {x || y ? 1 : 0} {x !== y ? 1 : 0}
          </div>
        ))}
      </div>
    </div>
  )
}