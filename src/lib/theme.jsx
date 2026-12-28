import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { PALETTES, DEFAULT_PALETTE, paletteById, resolvePalette } from './palettes.js'
import {
  FONTS,
  MONO_FONTS,
  SCALES,
  DEFAULT_FONT,
  DEFAULT_MONO,
  DEFAULT_SCALE,
  fontById,
  monoById,
  scaleById,
  resolveTypography,
} from './typography.js'
import { cx } from './motion.js'
import { ChevronRight, Check } from './icons.jsx'

const STORE_KEY = 'kinetic.palette'
const FONT_KEY = 'kinetic.font'
const SCALE_KEY = 'kinetic.scale'
const MONO_KEY = 'kinetic.mono'

/** Write a palette onto an element (default: <html>). Works without React. */
export function applyPalette(palette, target) {
  const p = typeof palette === 'string' ? paletteById(palette) : palette
  if (!p) return null
  const root =
    target || (typeof document !== 'undefined' ? document.documentElement : null)
  if (!root) return p
  const vars = resolvePalette(p)
  Object.keys(vars).forEach((name) => root.style.setProperty(name, vars[name]))
  root.setAttribute('data-k-palette', p.id)
  root.setAttribute('data-k-mode', p.mode)
  return p
}

function readStored(key, fallback, valid) {
  if (typeof window === 'undefined') return fallback
  try {
    const saved = window.localStorage.getItem(key)
    return saved && valid(saved) ? saved : fallback
  } catch (e) {
    return fallback
  }
}

function writeStored(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch (e) {
    /* storage can be full or blocked — the page still works */
  }
}

/* ---------------- density, permalinks and token export ---------------- */

export const DENSITIES = [
  { id: 'tight', name: 'Tight', note: '24 px controls' },
  { id: 'default', name: 'Default', note: '28 px controls' },
  { id: 'roomy', name: 'Roomy', note: '34 px controls' },
]

/** Write the density id onto an element (default: <html>). CSS does the rest. */
export function applyDensity(id = 'default', target) {
  const d = DENSITIES.find((x) => x.id === id) || DENSITIES[1]
  const root = target || (typeof document !== 'undefined' ? document.documentElement : null)
  if (root) root.setAttribute('data-k-density', d.id)
  return d
}

/** Read a theme setting from the page URL (?k-palette=…&k-font=…). */
function readUrlTheme(key) {
  if (typeof window === 'undefined') return null
  try {
    return new URLSearchParams(window.location.search).get(key)
  } catch (e) {
    return null
  }
}

/** Build a shareable link that carries the current theme in the query string. */
export function themeLink(config = {}) {
  const q = new URLSearchParams()
  const put = (key, value) => {
    const id = typeof value === 'string' ? value : value && value.id
    if (id) q.set(key, id)
  }
  put('k-palette', config.palette)
  put('k-font', config.font)
  put('k-scale', config.scale)
  put('k-mono', config.mono)
  put('k-density', config.density)
  const base =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : ''
  return `${base}?${q.toString()}`
}

/** Resolve the palette and type settings into a flat token object. */
export function themeTokens({ palette, font, scale, mono } = {}) {
  const p = typeof palette === 'string' ? paletteById(palette) : palette || paletteById(DEFAULT_PALETTE)
  return {
    palette: p.id,
    mode: p.mode,
    font: String(font || DEFAULT_FONT),
    scale: String(scale || DEFAULT_SCALE),
    mono: String(mono || DEFAULT_MONO),
    vars: {
      ...resolvePalette(p),
      ...resolveTypography({ font: font || DEFAULT_FONT, scale: scale || DEFAULT_SCALE, mono: mono || DEFAULT_MONO }),
    },
  }
}

const ThemeContext = createContext({
  palette: paletteById(DEFAULT_PALETTE),
  paletteId: DEFAULT_PALETTE,
  setPalette: () => {},
  palettes: PALETTES,
  font: fontById(DEFAULT_FONT),
  fontId: DEFAULT_FONT,
  setFont: () => {},
  fonts: FONTS,
  mono: monoById(DEFAULT_MONO),
  monoId: DEFAULT_MONO,
  setMono: () => {},
  monos: MONO_FONTS,
  scale: scaleById(DEFAULT_SCALE),
  scaleId: DEFAULT_SCALE,
  setScale: () => {},
  scales: SCALES,
  densityId: 'default',
  setDensity: () => {},
  densities: DENSITIES,
})

/**
 * Holds the active color palette and type settings, writes them to the
 * document and remembers them in localStorage.
 * Props: defaultPalette, palette, defaultFont, defaultScale, defaultMono.
 */
export function ThemeProvider({
  palette: initial,
  defaultPalette,
  defaultFont = DEFAULT_FONT,
  defaultScale = DEFAULT_SCALE,
  defaultMono = DEFAULT_MONO,
  children,
}) {
  const first =
    (typeof initial === 'string' && initial) ||
    (initial && initial.id) ||
    defaultPalette ||
    DEFAULT_PALETTE

  const [paletteId, setPaletteId] = useState(() => {
    const url = readUrlTheme('k-palette')
    if (url && paletteById(url).id === url) return url
    return readStored(STORE_KEY, first, (id) => paletteById(id).id === id)
  })
  const [fontId, setFontId] = useState(() => {
    const url = readUrlTheme('k-font')
    if (url && fontById(url).id === url) return url
    return readStored(FONT_KEY, defaultFont, (id) => fontById(id).id === id)
  })
  const [scaleId, setScaleId] = useState(() => {
    const url = readUrlTheme('k-scale')
    if (url && scaleById(url).id === url) return url
    return readStored(SCALE_KEY, defaultScale, (id) => scaleById(id).id === id)
  })
  const [monoId, setMonoId] = useState(() => {
    const url = readUrlTheme('k-mono')
    if (url && monoById(url).id === url) return url
    return readStored(MONO_KEY, defaultMono, (id) => monoById(id).id === id)
  })
  const [densityId, setDensityId] = useState(() => {
    const url = readUrlTheme('k-density')
    if (url && DENSITIES.some((d) => d.id === url)) return url
    return readStored('kinetic.density', 'default', (id) => DENSITIES.some((d) => d.id === id))
  })

  useEffect(() => {
    applyPalette(paletteId)
    writeStored(STORE_KEY, paletteId)
  }, [paletteId])

  useEffect(() => {
    const vars = resolveTypography({ font: fontId, scale: scaleId, mono: monoId })
    const root = document.documentElement
    Object.keys(vars).forEach((name) => root.style.setProperty(name, vars[name]))
    root.setAttribute('data-k-font', fontId)
    root.setAttribute('data-k-scale', scaleId)
    root.setAttribute('data-k-mono', monoId)
    writeStored(FONT_KEY, fontId)
    writeStored(SCALE_KEY, scaleId)
    writeStored(MONO_KEY, monoId)
  }, [fontId, scaleId, monoId])

  useEffect(() => {
    applyDensity(densityId)
    writeStored('kinetic.density', densityId)
  }, [densityId])

  const setPalette = useCallback((next) => {
    const id = typeof next === 'string' ? next : next && next.id
    if (id) setPaletteId(paletteById(id).id)
  }, [])
  const setFont = useCallback((next) => {
    const id = typeof next === 'string' ? next : next && next.id
    if (id) setFontId(fontById(id).id)
  }, [])
  const setScale = useCallback((next) => {
    const id = typeof next === 'string' ? next : next && next.id
    if (id) setScaleId(scaleById(id).id)
  }, [])
  const setMono = useCallback((next) => {
    const id = typeof next === 'string' ? next : next && next.id
    if (id) setMonoId(monoById(id).id)
  }, [])
  const setDensity = useCallback((next) => {
    const id = typeof next === 'string' ? next : next && next.id
    if (DENSITIES.some((d) => d.id === id)) setDensityId(id)
  }, [])

  const value = useMemo(
    () => ({
      palette: paletteById(paletteId),
      paletteId,
      setPalette,
      palettes: PALETTES,
      font: fontById(fontId),
      fontId,
      setFont,
      fonts: FONTS,
      mono: monoById(monoId),
      monoId,
      setMono,
      monos: MONO_FONTS,
      scale: scaleById(scaleId),
      scaleId,
      setScale,
      scales: SCALES,
      densityId,
      setDensity,
      densities: DENSITIES,
    }),
    [paletteId, setPalette, fontId, setFont, monoId, setMono, scaleId, setScale, densityId, setDensity]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}

function Swatches({ palette }) {
  return (
    <span className="k-swatch__chips" style={{ background: palette.paper }} aria-hidden="true">
      <i style={{ background: palette.accent }} />
      <i style={{ background: palette.lime }} />
      <i style={{ background: palette.ink }} />
    </span>
  )
}

/**
 * PaletteGrid — the swatch list. Used by the widget and by the docs page.
 */
export function PaletteGrid({ onPick }) {
  const { paletteId, setPalette } = useTheme()
  const groups = useMemo(() => {
    const map = new Map()
    PALETTES.forEach((p) => {
      if (!map.has(p.group)) map.set(p.group, [])
      map.get(p.group).push(p)
    })
    return [...map.entries()]
  }, [])

  return (
    <div className="k-palette__groups">
      {groups.map(([group, items]) => (
        <div className="k-palette__group" key={group}>
          <div className="k-palette__grouplabel">{group}</div>
          <div className="k-palette__grid">
            {items.map((p) => (
              <button
                type="button"
                key={p.id}
                className={cx('k-swatch', p.id === paletteId && 'is-active')}
                aria-pressed={p.id === paletteId}
                title={`${p.name} — ${p.mode}`}
                onClick={() => {
                  setPalette(p.id)
                  if (onPick) onPick(p.id)
                }}
              >
                <Swatches palette={p} />
                <span className="k-swatch__name">{p.name}</span>
                <span className="k-swatch__check" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function TypeRow({ item, active, onPick, style }) {
  return (
    <button
      type="button"
      className={cx('k-type__row', active && 'is-active')}
      aria-pressed={active}
      onClick={() => onPick(item.id)}
    >
      <span className="k-type__sample" style={{ ...style, fontFamily: item.stack }}>
        Ag
      </span>
      <span className="k-type__body">
        <span className="k-type__name">{item.name}</span>
        <span className="k-type__note">{item.note}</span>
      </span>
      <span className="k-type__check" aria-hidden="true">
        {active && <Check width={10} height={10} />}
      </span>
    </button>
  )
}

/**
 * TypePanel — font, size scale and code font.
 * Used by the widget and by the docs page.
 */
export function TypePanel({ onPick }) {
  const { fontId, setFont, fonts, scaleId, setScale, scales, monoId, setMono, monos } = useTheme()
  const pick = (setter) => (id) => {
    setter(id)
    if (onPick) onPick(id)
  }

  return (
    <div className="k-palette__groups">
      <div className="k-palette__group">
        <div className="k-palette__grouplabel">Face</div>
        <div className="k-type__list">
          {fonts.map((f) => (
            <TypeRow key={f.id} item={f} active={f.id === fontId} onPick={pick(setFont)} />
          ))}
        </div>
      </div>

      <div className="k-palette__group">
        <div className="k-palette__grouplabel">Size</div>
        <div className="k-type__list">
          {scales.map((s) => (
            <TypeRow
              key={s.id}
              item={s}
              active={s.id === scaleId}
              onPick={pick(setScale)}
              style={{ fontSize: `${Math.round(13 * s.factor)}px` }}
            />
          ))}
        </div>
      </div>

      <div className="k-palette__group">
        <div className="k-palette__grouplabel">Code</div>
        <div className="k-type__list">
          {monos.map((m) => (
            <TypeRow key={m.id} item={m} active={m.id === monoId} onPick={pick(setMono)} />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * DensitySwitch — tight, default or roomy controls. Writes data-k-density.
 */
export function DensitySwitch({ className }) {
  const { densityId, setDensity, densities } = useTheme()
  return (
    <div className={cx('k-density', className)} role="radiogroup" aria-label="Density">
      {densities.map((d) => (
        <button
          key={d.id}
          type="button"
          role="radio"
          aria-checked={d.id === densityId}
          className="k-density__opt"
          data-on={d.id === densityId || undefined}
          title={d.note}
          onClick={() => setDensity(d.id)}
        >
          <i data-size={d.id} aria-hidden="true" />
          <span>{d.name}</span>
        </button>
      ))}
    </div>
  )
}

/**
 * ThemeLink — copy a link that carries the palette, type and density,
 * or download the resolved tokens as JSON.
 */
export function ThemeLink({ className }) {
  const { palette, font, scale, mono, densityId } = useTheme()
  const [note, setNote] = useState('')
  const link = themeLink({ palette: palette.id, font: font.id, scale: scale.id, mono: mono.id, density: densityId })

  const flash = (text) => {
    setNote(text)
    setTimeout(() => setNote(''), 1800)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      flash('Link copied')
    } catch (e) {
      flash('Copy blocked — select the link and copy it')
    }
  }

  const exportTokens = () => {
    const data = {
      ...themeTokens({ palette, font: font.id, scale: scale.id, mono }),
      density: densityId,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kinetic-tokens-${palette.id}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
    flash('kinetic-tokens.json exported')
  }

  return (
    <div className={cx('k-themelink', className)}>
      <code className="k-themelink__url">{link.replace(/^https?:\/\//, '') || '?k-palette=…'}</code>
      <div className="row">
        <button type="button" className="k-btn k-btn--sm k-btn--solid" onClick={copy}>
          Copy link
        </button>
        <button type="button" className="k-btn k-btn--sm" onClick={exportTokens}>
          Export tokens
        </button>
        {note && (
          <span className="muted" role="status">
            {note}
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * ThemeSwitcher — the floating dock: color and type in one panel.
 * side: "left" | "right". Open state lives inside the widget.
 */
export function ThemeSwitcher({ side = 'left', openLabel = 'Theme' }) {
  const { palette, font, scale } = useTheme()
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('color')

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className={cx('k-palette', open && 'is-open')} data-side={side}>
      {open && (
        <div className="k-palette__panel" role="dialog" aria-label="Theme">
          <div className="k-palette__head">
            <div className="k-palette__tabs" role="tablist" aria-label="Theme part">
              {[
                ['color', 'Color'],
                ['type', 'Type'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  className={cx('k-palette__tab', tab === id && 'is-active')}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="k-palette__count">
              {tab === 'color' ? PALETTES.length : `${FONTS.length}/${SCALES.length}`}
            </span>
          </div>

          {tab === 'color' ? (
            <PaletteGrid onPick={() => setOpen(false)} />
          ) : (
            <TypePanel onPick={() => setOpen(false)} />
          )}

          <div className="k-palette__foot">
            {tab === 'color' ? (
              <>
                <code className="k-palette__token">data-k-palette="{palette.id}"</code>
                <span className="k-palette__mode">{palette.mode}</span>
              </>
            ) : (
              <>
                <code className="k-palette__token">
                  data-k-font="{font.id}"
                </code>
                <span className="k-palette__mode">{scale.name}</span>
              </>
            )}
          </div>
        </div>
      )}
      <button
        type="button"
        className="k-palette__fab"
        aria-expanded={open}
        aria-label={openLabel}
        onClick={() => setOpen((o) => !o)}
      >
        <span
          className="k-palette__dot"
          style={{
            background: `linear-gradient(150deg, ${palette.accent}, ${palette.lime})`,
          }}
        />
        <span className="k-palette__name">{palette.name}</span>
        <span className="k-palette__sep" aria-hidden="true" />
        <span className="k-palette__font">{font.name}</span>
        <span className={cx('k-palette__chev', open && 'is-open')}>
          <ChevronRight width={11} height={11} />
        </span>
      </button>
    </div>
  )
}
