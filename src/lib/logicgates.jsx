import React, { useState } from 'react'
import { cx } from './motion.js'

export function LogicGates({ className }) {
  const [a, setA] = useState(false)
  const [b, setB] = useState(true)
  const and = a && b
  const or = a || b
  const not = !a
  return (
    <div className={cx('k-gates', className)}>
      <div className="k-gates__inputs">
        <button type="button" onClick={() => setA((v) => !v)} data-on={a || undefined}>A</button>
        <button type="button" onClick={() => setB((v) => !v)} data-on={b || undefined}>B</button>
      </div>
      <div className="k-gates__outputs">
        <span>AND: {and ? 1 : 0}</span>
        <span>OR: {or ? 1 : 0}</span>
        <span>NOT A: {not ? 1 : 0}</span>
      </div>
    </div>
  )
}
