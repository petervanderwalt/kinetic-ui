import React, { useState } from 'react'
import { cx } from './motion.js'
import { Copy, Check } from './icons.jsx'

export const CODE_SAMPLE = `const x = useTheme()
applyPalette('indigo')
return <App />`

export function CodeBlock({ code = CODE_SAMPLE, lang = 'jsx', className }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {}
    setDone(true)
    setTimeout(() => setDone(false), 1200)
  }
  const lines = code.split('\n')
  return (
    <div className={cx('k-code', className)}>
      <div className="k-code__head">
        <span className="k-code__lang mono">{lang}</span>
        <button type="button" className="k-code__copy" onClick={copy} aria-label="Copy code">
          {done ? <Check width={11} height={11} /> : <Copy width={11} height={11} />}
          {done ? 'copied' : 'copy'}
        </button>
      </div>
      <pre className="k-code__pre">
        {lines.map((l, i) => (
          <div key={i} className="k-code__line">
            <span className="k-code__num mono">{i + 1}</span>
            <code>{l || ' '}</code>
          </div>
        ))}
      </pre>
    </div>
  )
}
