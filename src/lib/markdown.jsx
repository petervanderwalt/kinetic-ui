import React from 'react'
import { cx } from './motion.js'

export const MD_SAMPLE = `# Kinetic UI

A **compact** kit with *motion* built in.

- 24 palettes
- 8 font faces
- \`npm i kinetic-ui\`

> Small type. Big response.`

function inline(s) {
  return s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
}

export function Markdown({ source = MD_SAMPLE, className }) {
  const lines = source.split('\n')
  const out = []
  let list = []
  const flush = () => {
    if (list.length) {
      out.push(<ul key={`ul-${out.length}`}>{list.map((l, i) => <li key={i} dangerouslySetInnerHTML={{ __html: inline(l) }} />)}</ul>)
      list = []
    }
  }
  lines.forEach((line, i) => {
    if (/^# /.test(line)) {
      flush()
      out.push(<h1 key={i} dangerouslySetInnerHTML={{ __html: inline(line.slice(2)) }} />)
    } else if (/^## /.test(line)) {
      flush()
      out.push(<h2 key={i} dangerouslySetInnerHTML={{ __html: inline(line.slice(3)) }} />)
    } else if (/^- /.test(line)) {
      list.push(line.slice(2))
    } else if (/^> /.test(line)) {
      flush()
      out.push(<blockquote key={i} dangerouslySetInnerHTML={{ __html: inline(line.slice(2)) }} />)
    } else if (line.trim() === '') {
      flush()
    } else {
      flush()
      out.push(<p key={i} dangerouslySetInnerHTML={{ __html: inline(line) }} />)
    }
  })
  flush()
  return <div className={cx('k-md', className)}>{out}</div>
}
