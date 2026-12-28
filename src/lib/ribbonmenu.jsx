import React, { useState } from 'react'
import { cx } from './motion.js'
import {
  File,
  Folder,
  Save,
  Image,
  Table,
  ChartBar,
  Scissors,
  Clipboard,
  Search,
  Replace,
  ZoomIn,
  ZoomOut,
  Ruler,
  Guides,
  Plus,
  Copy,
} from './icons.jsx'

export function RibbonMenu({ tabs = [], defaultTab, onChange, onStatic, className }) {
  const initial = defaultTab || (tabs.find((t) => !t.disabled)?.id ?? tabs[0]?.id)
  const [active, setActive] = useState(initial)
  const [openDrop, setOpenDrop] = useState(null)

  const handleTab = (tab) => {
    if (tab.disabled) return
    if (tab.static) {
      onStatic?.(tab)
      tab.onClick?.()
      return
    }
    setActive(tab.id)
    onChange?.(tab.id)
    setOpenDrop(null)
  }

  const activeTab = tabs.find((t) => t.id === active)

  const renderButton = (btn, key) => {
    const type = btn.type || 'button'
    const isDrop = Array.isArray(btn.items) && btn.items.length > 0
    const dropId = btn.id || `${btn.label}-${key}`
    const open = openDrop === dropId

    const cls = cx(
      'k-ribbon__btn',
      type === 'icon' && 'k-ribbon__btn--icon',
      type === 'tool' && 'k-ribbon__btn--tool',
      btn.checked && 'is-checked',
      btn.disabled && 'is-disabled',
      isDrop && 'k-ribbon__btn--drop',
      className && ''
    )

    const inner = (
      <>
        {btn.icon ? <span className="k-ribbon__icon">{btn.icon}</span> : null}
        {type !== 'tool' ? <span className="k-ribbon__caption">{btn.label}</span> : null}
        {isDrop ? <span className="k-ribbon__caret" aria-hidden="true">▾</span> : null}
      </>
    )

    if (btn.split) {
      return (
        <div className="k-ribbon__split" key={key}>
          <button
            type="button"
            className={cx('k-ribbon__btn', 'k-ribbon__btn--main', btn.checked && 'is-checked')}
            disabled={btn.disabled}
            onClick={btn.onClick}
          >
            {btn.icon ? <span className="k-ribbon__icon">{btn.icon}</span> : null}
            {btn.label ? <span className="k-ribbon__caption">{btn.label}</span> : null}
          </button>
          <button
            type="button"
            className="k-ribbon__btn k-ribbon__btn--split"
            disabled={btn.disabled}
            onClick={() => setOpenDrop(open ? null : dropId)}
            aria-expanded={open}
            aria-haspopup="menu"
          >
            <span className="k-ribbon__caret" aria-hidden="true">▾</span>
          </button>
          {open ? (
            <ul className="k-ribbon__dropdown" role="menu">
              {btn.items.map((it, i) => (
                <li key={i} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    className={cx('k-ribbon__dropitem', it.checked && 'is-checked')}
                    onClick={() => {
                      it.onClick?.()
                      setOpenDrop(null)
                    }}
                  >
                    {it.checked ? <span className="k-ribbon__check">✓</span> : null}
                    {it.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )
    }

    return (
      <div className="k-ribbon__btnwrap" key={key}>
        <button
          type="button"
          className={cls}
          disabled={btn.disabled}
          aria-expanded={isDrop ? open : undefined}
          aria-haspopup={isDrop ? 'menu' : undefined}
          onClick={() => {
            if (isDrop) {
              setOpenDrop(open ? null : dropId)
              return
            }
            btn.onClick?.()
            if (btn.toggle) btn.onToggle?.(btn.label)
          }}
        >
          {inner}
        </button>
        {isDrop && open ? (
          <ul className="k-ribbon__dropdown" role="menu">
            {btn.items.map((it, i) => (
              <li key={i} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className={cx('k-ribbon__dropitem', it.checked && 'is-checked')}
                  onClick={() => {
                    it.onClick?.()
                    setOpenDrop(null)
                  }}
                >
                  {it.checked ? <span className="k-ribbon__check">✓</span> : null}
                  {it.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    )
  }

  return (
    <div className={cx('k-ribbon', className)}>
      <div className="k-ribbon__tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === active && !tab.static}
            className={cx(
              'k-ribbon__tab',
              tab.id === active && !tab.static && 'is-active',
              tab.static && 'is-static',
              tab.disabled && 'is-disabled'
            )}
            disabled={tab.disabled}
            onClick={() => handleTab(tab)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="k-ribbon__content">
        {activeTab && !activeTab.static ? (
          (activeTab.groups || []).map((group, gi) => (
            <div className="k-ribbon__group" key={gi}>
              <div className={cx('k-ribbon__items', group.toggle && 'k-ribbon__items--toggle')}>
                {(group.items || []).map((btn, bi) => renderButton(btn, `${gi}-${bi}`))}
              </div>
              {group.title ? <span className="k-ribbon__grouptitle">{group.title}</span> : null}
            </div>
          ))
        ) : (
          <div className="k-ribbon__empty">Select a tab</div>
        )}
      </div>
    </div>
  )
}

export const RIBBON_TABS = [
  {
    id: 'home',
    label: 'Home',
    groups: [
      {
        title: 'File',
        items: [
          { label: 'New', icon: <File width={16} height={16} />, type: 'button' },
          { label: 'Open', icon: <Folder width={16} height={16} />, type: 'button' },
          { label: 'Save', icon: <Save width={16} height={16} />, type: 'button' },
        ],
      },
      {
        title: 'Format',
        toggle: true,
        items: [
          { label: 'Bold', icon: 'B', type: 'icon', toggle: true },
          { label: 'Italic', icon: 'I', type: 'icon', toggle: true },
          { label: 'Underline', icon: 'U', type: 'icon', toggle: true },
        ],
      },
      {
        title: 'Insert',
        items: [
          { label: 'Picture',
            icon: <Image width={16} height={16} />,
            type: 'button',
            items: [{ label: 'From file' }, { label: 'From web' }, { label: 'Screenshot' }],
          },
          { label: 'Table', icon: <Table width={16} height={16} />, type: 'button' },
          { label: 'Chart', icon: <ChartBar width={16} height={16} />, type: 'button' },
        ],
      },
    ],
  },
  {
    id: 'edit',
    label: 'Edit',
    groups: [
      {
        title: 'Clipboard',
        items: [
          { label: 'Cut', icon: <Scissors width={16} height={16} />, type: 'button' },
          { label: 'Copy', icon: <Copy width={16} height={16} />, type: 'button' },
          { label: 'Paste', icon: <Clipboard width={16} height={16} />, type: 'button', split: true, items: [{ label: 'Paste as text' }, { label: 'Paste special' }] },
        ],
      },
      {
        title: 'Find',
        items: [
          { label: 'Find', icon: <Search width={16} height={16} />, type: 'button' },
          { label: 'Replace', icon: <Replace width={16} height={16} />, type: 'button' },
        ],
      },
    ],
  },
  {
    id: 'view',
    label: 'View',
    groups: [
      {
        title: 'Zoom',
        items: [
          { label: 'Zoom in', icon: <ZoomIn width={16} height={16} />, type: 'icon' },
          { label: 'Zoom out', icon: <ZoomOut width={16} height={16} />, type: 'icon' },
          { label: '100%', icon: '1:1', type: 'icon' },
        ],
      },
      {
        title: 'Layout',
        items: [
          { label: 'Ruler', icon: <Ruler width={16} height={16} />, type: 'tool' },
          { label: 'Grid', icon: '#', type: 'tool' },
          { label: 'Guides', icon: <Guides width={16} height={16} />, type: 'tool' },
        ],
      },
    ],
  },
  { id: 'help', label: 'Help', static: true, onClick: () => {} },
]
