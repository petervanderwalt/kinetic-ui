import React, { useRef, useState } from 'react'
import { cx } from './motion.js'
import { Bold, Italic, Underline, Code, Link, List } from './icons.jsx'

const TOOLS = [
  { key: 'bold', label: 'Bold', icon: Bold, cmd: 'bold' },
  { key: 'italic', label: 'Italic', icon: Italic, cmd: 'italic' },
  { key: 'underline', label: 'Underline', icon: Underline, cmd: 'underline' },
  { key: 'code', label: 'Code', icon: Code, cmd: 'formatBlock', arg: 'pre' },
  { key: 'list', label: 'List', icon: List, cmd: 'insertUnorderedList' },
]

export const RTE_SAMPLE = '<p><strong>Kinetic</strong> is a dense React + CSS kit. Try <em>selecting</em> text and using the toolbar.</p>'

export function RichTextEditor({ value = RTE_SAMPLE, className }) {
  const editor = useRef(null)
  const [active, setActive] = useState({})

  const exec = (tool) => {
    document.execCommand(tool.cmd, false, tool.arg)
    editor.current?.focus()
    refresh()
  }

  const refresh = () => {
    const next = {}
    for (const t of TOOLS) {
      try { next[t.key] = document.queryCommandState(t.cmd) } catch { next[t.key] = false }
    }
    setActive(next)
  }

  return (
    <div className={cx('k-rte', className)}>
      <div className="k-rte__bar" role="toolbar" aria-label="Formatting">
        {TOOLS.map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.key}
              type="button"
              className="k-rte__btn"
              data-on={active[t.key] || undefined}
              title={t.label}
              aria-label={t.label}
              aria-pressed={active[t.key] || false}
              onClick={() => exec(t)}
            >
              <Icon width={12} height={12} />
            </button>
          )
        })}
        <span className="k-rte__sep" aria-hidden="true" />
        <button
          type="button"
          className="k-rte__btn"
          title="Link"
          aria-label="Link"
          onClick={() => {
            const url = window.prompt('URL')
            if (url) document.execCommand('createLink', false, url)
            editor.current?.focus()
          }}
        >
          <Link width={12} height={12} />
        </button>
      </div>
      <div
        ref={editor}
        className="k-rte__editor"
        contentEditable
        suppressContentEditableWarning
        dangerouslySetInnerHTML={{ __html: value }}
        onKeyUp={refresh}
        onMouseUp={refresh}
        onFocus={refresh}
      />
    </div>
  )
}