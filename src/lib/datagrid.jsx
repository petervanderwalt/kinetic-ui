import React, { useMemo, useRef, useState } from 'react'
import { cx } from './motion.js'
import { ChevronRight } from './icons.jsx'
import { Checkbox } from './Inputs.jsx'

/* ============================================================
   Large-list parts: a sortable, resizable grid with selection
   and paging, a tree view, a pager and a filter chip row.
   ============================================================ */

const NAMES = [
  'Orbit sync', 'Draft review', 'Pricing test', 'Onboarding v3', 'Ledger split',
  'Nightly build', 'Search index', 'Billing retry', 'Inbox rules', 'Map tiles',
  'Image pass', 'Queue drain', 'Token budget', 'Schema diff',
]
const OWNERS = ['AM', 'KL', 'JD', 'RT', 'PN', 'YO']
const STATES = [
  ['Live', 'accent'],
  ['Queued', 'lime'],
  ['Live', 'accent'],
  ['Paused', null],
  ['Failed', 'danger'],
]

export const GRID_COLUMNS = [
  { key: 'name', label: 'Name', width: 156 },
  { key: 'owner', label: 'Owner', width: 66 },
  { key: 'state', label: 'State', width: 92 },
  { key: 'p95', label: 'p95', width: 62, align: 'right', mono: true },
  { key: 'builds', label: 'Builds', width: 68, align: 'right', mono: true },
  { key: 'seen', label: 'Seen', width: 58, align: 'right', mono: true },
]

export const GRID_ROWS = NAMES.map((name, i) => ({
  id: `r${i + 1}`,
  name,
  owner: OWNERS[i % OWNERS.length],
  state: STATES[i % STATES.length][0],
  stateTone: STATES[i % STATES.length][1],
  p95: 84 + ((i * 37) % 220),
  builds: 12 + ((i * 17) % 140),
  seen: `${2 + ((i * 7) % 50)}m`,
}))

export function Pagination({ page = 1, pages = 4, onChange, className }) {
  const nums = Array.from({ length: pages }, (_, i) => i + 1)
  return (
    <div className={cx('k-pager', className)}>
      <button
        type="button"
        className="k-pager__btn"
        disabled={page <= 1}
        onClick={() => onChange?.(page - 1)}
        aria-label="Previous page"
      >
        <ChevronRight width={11} height={11} style={{ transform: 'rotate(180deg)' }} />
      </button>
      {nums.map((n) => (
        <button
          key={n}
          type="button"
          className="k-pager__btn"
          data-on={n === page || undefined}
          onClick={() => onChange?.(n)}
          aria-current={n === page ? 'page' : undefined}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        className="k-pager__btn"
        disabled={page >= pages}
        onClick={() => onChange?.(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight width={11} height={11} />
      </button>
    </div>
  )
}

export function DataGrid({
  columns = GRID_COLUMNS,
  rows = GRID_ROWS,
  pageSize = 6,
  selectable = true,
  editable = false,
  reorder = false,
  pinnable = false,
  onEdit,
  onChange,
  className,
}) {
  const [data, setData] = useState(rows)
  const [sort, setSort] = useState({ key: 'name', dir: 1 })
  const [picked, setPicked] = useState([])
  const [page, setPage] = useState(1)
  const [widths, setWidths] = useState(() =>
    Object.fromEntries(columns.map((c) => [c.key, c.width || 110]))
  )
  const [pinned, setPinned] = useState(null)
  const [editing, setEditing] = useState(null)
  const [overRow, setOverRow] = useState(null)
  const drag = useRef(null)
  const rowDrag = useRef(null)

  const sorted = useMemo(() => {
    const list = [...data]
    if (!sort.key) return list
    list.sort((a, b) => {
      const x = a[sort.key]
      const y = b[sort.key]
      if (typeof x === 'number' && typeof y === 'number') return (x - y) * sort.dir
      return String(x).localeCompare(String(y)) * sort.dir
    })
    return list
  }, [data, sort])

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const current = Math.min(page, pages)
  const slice = sorted.slice((current - 1) * pageSize, current * pageSize)
  const allPicked = slice.length > 0 && slice.every((r) => picked.includes(r.id))

  const toggle = (id) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const head = (key) => {
    setSort((s) =>
      s.key === key ? { key, dir: -s.dir } : { key, dir: 1 }
    )
    setPage(1)
  }

  const template = `${selectable ? '26px ' : ''}${reorder ? '22px ' : ''}${columns
    .map((c) => `${widths[c.key]}px`)
    .join(' ')}`
  const pinLeft = (selectable ? 26 : 0) + (reorder ? 22 : 0)

  const startEdit = (r, c) => {
    if (!editable) return
    setEditing({ id: r.id, key: c.key, value: String(r[c.key] ?? '') })
  }

  const commitEdit = () => {
    if (!editing) return
    const original = data.find((x) => x.id === editing.id)
    if (!original) return setEditing(null)
    let value = editing.value
    if (typeof original[editing.key] === 'number') {
      const n = Number(value)
      value = Number.isFinite(n) ? n : original[editing.key]
    }
    setEditing(null)
    if (original[editing.key] === value) return
    const next = data.map((x) => (x.id === editing.id ? { ...x, [editing.key]: value } : x))
    setData(next)
    onEdit?.(editing.id, editing.key, value)
    onChange?.(next)
  }

  const commitOrder = (next) => {
    setData(next)
    setSort({ key: null, dir: 1 })
    setPage(1)
    onChange?.(next)
  }

  /* reorder in the order the rows are shown, then drop back to that plain order */
  const moveRow = (id, dir) => {
    const list = [...sorted]
    const i = list.findIndex((r) => r.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= list.length) return
    ;[list[i], list[j]] = [list[j], list[i]]
    commitOrder(list)
  }

  const dropRow = (targetId) => {
    const fromId = rowDrag.current
    rowDrag.current = null
    setOverRow(null)
    if (!fromId || fromId === targetId) return
    const list = [...sorted]
    const from = list.findIndex((r) => r.id === fromId)
    const to = list.findIndex((r) => r.id === targetId)
    if (from < 0 || to < 0) return
    const [item] = list.splice(from, 1)
    list.splice(to, 0, item)
    commitOrder(list)
  }

  const startResize = (e, key) => {
    e.preventDefault()
    e.stopPropagation()
    drag.current = { key, x: e.clientX, w: widths[key] }
    const move = (ev) => {
      if (!drag.current) return
      const next = Math.max(48, drag.current.w + ev.clientX - drag.current.x)
      setWidths((all) => ({ ...all, [drag.current.key]: next }))
    }
    const up = () => {
      drag.current = null
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return (
    <div className={cx('k-grid', className)}>
      <div className="k-grid__scroll">
        <div className="k-grid__table" style={{ '--cols': template }} role="grid">
          <div className="k-grid__row k-grid__row--head" role="row">
            {reorder && <span className="k-grid__cell k-grid__cell--handle" aria-hidden="true" />}
            {selectable && (
              <span className="k-grid__cell k-grid__cell--check">
                <Checkbox
                  checked={allPicked}
                  aria-label="Select page"
                  onChange={() =>
                    setPicked((p) =>
                      allPicked
                        ? p.filter((id) => !slice.some((r) => r.id === id))
                        : [...new Set([...p, ...slice.map((r) => r.id)])]
                    )
                  }
                />
              </span>
            )}
            {columns.map((c) => (
              <span
                key={c.key}
                className="k-grid__cell k-grid__cell--head"
                data-align={c.align}
                onClick={() => head(c.key)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    head(c.key)
                  }
                }}
                role="columnheader"
                tabIndex={0}
                title={`Sort by ${c.label}`}
                data-pinned={pinned === c.key || undefined}
                style={pinned === c.key ? { left: pinLeft } : undefined}
                aria-sort={
                  sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'
                }
              >
                {c.label}
                <i className="k-grid__sort" data-on={sort.key === c.key || undefined} data-dir={sort.dir} aria-hidden="true" />
                {pinnable && (
                  <button
                    type="button"
                    className="k-grid__pin"
                    data-on={pinned === c.key || undefined}
                    aria-pressed={pinned === c.key}
                    aria-label={pinned === c.key ? `Unpin ${c.label}` : `Pin ${c.label}`}
                    title={pinned === c.key ? 'Unpin this column' : 'Pin this column'}
                    onClick={(e) => {
                      e.stopPropagation()
                      setPinned((p) => (p === c.key ? null : c.key))
                    }}
                  />
                )}
                <i className="k-grid__grip" onPointerDown={(e) => startResize(e, c.key)} aria-hidden="true" />
              </span>
            ))}
          </div>

          {slice.map((r) => (
            <div
              className="k-grid__row"
              key={r.id}
              role="row"
              data-picked={picked.includes(r.id) || undefined}
              data-over={overRow === r.id || undefined}
              onDragOver={(e) => {
                if (!reorder || !rowDrag.current) return
                e.preventDefault()
                setOverRow(r.id)
              }}
              onDrop={(e) => {
                if (!reorder) return
                e.preventDefault()
                dropRow(r.id)
              }}
            >
              {reorder && (
                <span className="k-grid__cell k-grid__cell--handle">
                  <span
                    className="k-grid__handle"
                    role="button"
                    tabIndex={0}
                    draggable
                    aria-label={`Reorder ${r.name}. Use the up and down arrow keys.`}
                    title="Drag to reorder, or use the arrow keys"
                    onDragStart={(e) => {
                      rowDrag.current = r.id
                      e.dataTransfer.effectAllowed = 'move'
                      e.dataTransfer.setData('text/plain', r.id)
                    }}
                    onDragEnd={() => {
                      rowDrag.current = null
                      setOverRow(null)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowUp') {
                        e.preventDefault()
                        moveRow(r.id, -1)
                      } else if (e.key === 'ArrowDown') {
                        e.preventDefault()
                        moveRow(r.id, 1)
                      }
                    }}
                  >
                    <i />
                    <i />
                    <i />
                  </span>
                </span>
              )}
              {selectable && (
                <span className="k-grid__cell k-grid__cell--check">
                  <Checkbox
                    checked={picked.includes(r.id)}
                    onChange={() => toggle(r.id)}
                    aria-label={`Select ${r.name}`}
                  />
                </span>
              )}
              {columns.map((c) => (
                <span
                  key={c.key}
                  className="k-grid__cell"
                  role="gridcell"
                  data-align={c.align}
                  data-mono={c.mono || undefined}
                  data-kind={c.key}
                  data-pinned={pinned === c.key || undefined}
                  data-editable={editable || undefined}
                  style={pinned === c.key ? { left: pinLeft } : undefined}
                  tabIndex={editable ? 0 : undefined}
                  title={editable ? 'Double-click or press Enter to edit' : undefined}
                  onDoubleClick={editable ? () => startEdit(r, c) : undefined}
                  onKeyDown={
                    editable
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === 'F2') {
                            e.preventDefault()
                            startEdit(r, c)
                          }
                        }
                      : undefined
                  }
                >
                  {editing && editing.id === r.id && editing.key === c.key ? (
                    <input
                      className="k-grid__edit"
                      autoFocus
                      value={editing.value}
                      aria-label={`Edit ${c.label} for ${r.name}`}
                      onChange={(e) =>
                        setEditing((ed) => (ed ? { ...ed, value: e.target.value } : ed))
                      }
                      onBlur={commitEdit}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          commitEdit()
                        } else if (e.key === 'Escape') {
                          e.preventDefault()
                          setEditing(null)
                        }
                      }}
                    />
                  ) : c.key === 'owner' ? (
                    <span className="k-grid__avatar">{r.owner}</span>
                  ) : c.key === 'state' ? (
                    <span className="k-grid__state" data-tone={r.stateTone}>
                      <i />
                      {r.state}
                    </span>
                  ) : (
                    r[c.key]
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="k-grid__foot">
        <span className="k-grid__count mono">
          {picked.length} selected · {sorted.length} rows
        </span>
        <Pagination page={current} pages={pages} onChange={setPage} />
      </div>
    </div>
  )
}

export const TREE = [
  {
    id: 'src',
    label: 'src',
    count: 9,
    children: [
      {
        id: 'lib',
        label: 'lib',
        count: 6,
        children: [
          { id: 'daw', label: 'daw.jsx', count: 0, size: '24 kB' },
          { id: 'date', label: 'datetime.jsx', count: 0, size: '9 kB' },
          { id: 'grid', label: 'datagrid.jsx', count: 0, size: '7 kB' },
        ],
      },
      { id: 'App', label: 'App.jsx', count: 0, size: '51 kB' },
      { id: 'demo', label: 'demo.css', count: 0, size: '18 kB' },
    ],
  },
  {
    id: 'docs',
    label: 'docs',
    count: 2,
    children: [
      { id: 'theming', label: 'theming.md', count: 0, size: '6 kB' },
      { id: 'motion', label: 'motion.md', count: 0, size: '4 kB' },
    ],
  },
  { id: 'readme', label: 'README.md', count: 0, size: '3 kB' },
]

function TreeBranch({ nodes, depth, open, toggle, active, onPick }) {
  return nodes.map((n) => {
    const hasKids = !!n.children?.length
    const isOpen = open.includes(n.id)
    return (
      <div className="k-tree__branch" key={n.id}>
        <button
          type="button"
          className="k-tree__row"
          data-active={active === n.id || undefined}
          style={{ '--depth': depth }}
          onClick={() => {
            if (hasKids) toggle(n.id)
            onPick?.(n)
          }}
        >
          <span className="k-tree__twist" data-open={isOpen || undefined} data-leaf={!hasKids || undefined}>
            {hasKids && <ChevronRight width={10} height={10} />}
          </span>
          <span className="k-tree__icon" data-kind={hasKids ? 'folder' : 'file'} />
          <span className="k-tree__name">{n.label}</span>
          {n.size && <span className="k-tree__size mono">{n.size}</span>}
          {!!n.count && <span className="k-tree__count mono">{n.count}</span>}
        </button>
        {hasKids && (
          <div className="k-tree__kids" data-open={isOpen || undefined}>
            <div>
              <TreeBranch
                nodes={n.children}
                depth={depth + 1}
                open={open}
                toggle={toggle}
                active={active}
                onPick={onPick}
              />
            </div>
          </div>
        )}
      </div>
    )
  })
}

export function TreeView({ nodes = TREE, defaultOpen = ['src', 'lib'], onPick, className }) {
  const [open, setOpen] = useState(defaultOpen)
  const [active, setActive] = useState('date')
  const toggle = (id) =>
    setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]))

  return (
    <div className={cx('k-tree', className)} role="tree">
      <TreeBranch
        nodes={nodes}
        depth={0}
        open={open}
        toggle={toggle}
        active={active}
        onPick={(n) => {
          setActive(n.id)
          onPick?.(n)
        }}
      />
    </div>
  )
}

export const FILTERS = [
  { id: 'live', label: 'Live', count: 6 },
  { id: 'queued', label: 'Queued', count: 3 },
  { id: 'failed', label: 'Failed', count: 1 },
  { id: 'stale', label: 'Stale', count: 4 },
]

export function FilterChips({ filters = FILTERS, initial = ['live'], onChange, className }) {
  const [active, setActive] = useState(initial)
  const flip = (id) => {
    const next = active.includes(id) ? active.filter((x) => x !== id) : [...active, id]
    setActive(next)
    onChange?.(next)
  }
  return (
    <div className={cx('k-chips', className)}>
      {filters.map((f) => (
        <button
          key={f.id}
          type="button"
          className="k-chips__item"
          data-on={active.includes(f.id) || undefined}
          onClick={() => flip(f.id)}
          aria-pressed={active.includes(f.id)}
        >
          {f.label}
          <span className="k-chips__n">{f.count}</span>
        </button>
      ))}
      {active.length > 0 && (
        <button
          type="button"
          className="k-chips__clear"
          onClick={() => {
            setActive([])
            onChange?.([])
          }}
        >
          Clear
        </button>
      )}
    </div>
  )
}
