import React, { useState } from 'react'
import { cx } from './motion.js'

export const FILE_TREE = [
  { name: 'src', type: 'dir', children: [
    { name: 'App.jsx', type: 'file' },
    { name: 'lib', type: 'dir', children: [
      { name: 'index.js', type: 'file' },
      { name: 'kinetic.css', type: 'file' },
    ] },
  ] },
  { name: 'package.json', type: 'file' },
]

function Node({ node, depth }) {
  const [open, setOpen] = useState(node.type === 'dir')
  return (
    <div style={{ paddingLeft: depth * 12 }}>
      <button
        type="button"
        className="k-filebrowser__row"
        onClick={() => node.type === 'dir' && setOpen((v) => !v)}
      >
        <span>{node.type === 'dir' ? (open ? '▾' : '▸') : '·'}</span>
        <span>{node.name}</span>
      </button>
      {open && node.children?.map((c, i) => <Node key={i} node={c} depth={depth + 1} />)}
    </div>
  )
}

export function FileBrowser({ tree = FILE_TREE, className }) {
  return (
    <div className={cx('k-filebrowser', className)}>
      {tree.map((n, i) => <Node key={i} node={n} depth={0} />)}
    </div>
  )
}
