import React, { useMemo, useState } from 'react'
import { Input, cx } from './lib/index.js'
import catalog from './catalog.json'

const KINDS = [
  { id: 'components', label: 'Components', items: catalog.components },
  { id: 'data', label: 'Data', items: catalog.data },
  { id: 'helpers', label: 'Functions', items: catalog.helpers },
]

function Copy({ text }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className={cx('docs__copy', done && 'is-done')}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 1400)
        } catch {
          setDone(false)
        }
      }}
    >
      {done ? 'Copied' : 'Copy'}
    </button>
  )
}

function snippet(kind, e) {
  if (kind !== 'components') return `import { ${e.name} } from 'kinetic-ui'`
  return `import { ${e.name} } from 'kinetic-ui'\n\n<${e.name} />`
}

function Props({ entry }) {
  if (!entry.props?.length && !entry.rest) {
    return           <p className="docs__none">No props. It renders its children or its own content.</p>
  }
  return (
    <>
      {entry.props?.length > 0 && (
        <table className="docs__props">
          <tbody>
            {entry.props.map((p) => (
              <tr key={p.name}>
                <td className="mono docs__pname">{p.name}</td>
                <td className="mono docs__pdef">{p.def ? p.def : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {entry.rest && <p className="docs__none">Also takes other attributes (…rest).</p>}
    </>
  )
}

export function DocsPage() {
  const [kind, setKind] = useState('components')
  const [group, setGroup] = useState('All')
  const [query, setQuery] = useState('')

  const active = KINDS.find((k) => k.id === kind)
  const groups = useMemo(() => ['All', ...new Set(active.items.map((e) => e.group))], [active])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return active.items.filter((e) => {
      if (group !== 'All' && e.group !== group) return false
      if (!q) return true
      return (
        e.name.toLowerCase().includes(q) ||
        (e.blurb || '').toLowerCase().includes(q) ||
        e.file.toLowerCase().includes(q)
      )
    })
  }, [active, group, query])

  const install = `npm install /path/to/kinetic-ui-${'0.1.0'}.tgz\n\nimport 'kinetic-ui/kinetic.css'`

  return (
    <div className="docs">
      <div className="docs__intro">
        <div>
          <div className="k-label">Reference · generated from source</div>
          <p className="docs__lead">
            {catalog.components.length} components, {catalog.data.length} data lists and{' '}
            {catalog.helpers.length} functions. Props and defaults are read from the
            signatures. Run <span className="mono">npm run docs</span> after a change.
          </p>
        </div>
        <div className="docs__install">
          <pre className="mono">{install}</pre>
          <Copy text={install} />
        </div>
      </div>

      <div className="docs__bar">
        <div className="docs__kinds" role="tablist" aria-label="Catalog kind">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              role="tab"
              aria-selected={kind === k.id}
              className={cx('docs__kind', kind === k.id && 'is-on')}
              onClick={() => {
                setKind(k.id)
                setGroup('All')
              }}
            >
              {k.label} <span className="mono">{k.items.length}</span>
            </button>
          ))}
        </div>
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by name, purpose or file…"
          aria-label="Filter the catalog"
        />
      </div>

      <div className="docs__groups">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            className={cx('docs__chip', group === g && 'is-on')}
            onClick={() => setGroup(g)}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="docs__count mono">
        {shown.length} of {active.items.length}
      </div>

      <div className="docs__list">
        {shown.map((e) => {
          const code = snippet(kind, e)
          return (
            <article key={e.name} className="docs__item" id={`doc-${e.name}`}>
              <header className="docs__head">
                <span className="docs__name mono">{e.name}</span>
                <span className="docs__meta mono">
                  {e.group} · {e.file}
                </span>
              </header>
              {e.blurb ? (
                <p className="docs__blurb">{e.blurb}</p>
              ) : (
                <p className="docs__blurb docs__blurb--none">No note yet.</p>
              )}
              {kind === 'components' && <Props entry={e} />}
              <div className="docs__code">
                <pre className="mono">{code}</pre>
                <Copy text={code} />
              </div>
            </article>
          )
        })}
        {shown.length === 0 && (
          <p className="docs__empty">Nothing matches “{query}”. Clear the filter or pick another group.</p>
        )}
      </div>
    </div>
  )
}

export default DocsPage
