import React, { useState } from 'react'
import { cx } from './motion.js'

export function ChatInput({ className }) {
  const [value, setValue] = useState('')
  const [files, setFiles] = useState([])
  const addFile = () => setFiles((f) => [...f, `file-${f.length + 1}.png`])
  const send = () => { setValue(''); setFiles([]) }
  return (
    <div className={cx('k-chatinput', className)}>
      {files.length > 0 && (
        <div className="k-chatinput__files">
          {files.map((f, i) => (
            <span key={i} className="k-chatinput__chip">{f}</span>
          ))}
        </div>
      )}
      <div className="k-chatinput__row">
        <button type="button" onClick={addFile} aria-label="Attach">+</button>
        <textarea value={value} onChange={(e) => setValue(e.target.value)} placeholder="Message" rows={1} />
        <button type="button" onClick={send} aria-label="Send">→</button>
      </div>
    </div>
  )
}
