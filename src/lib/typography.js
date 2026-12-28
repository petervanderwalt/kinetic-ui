/* ============================================================
   Kinetic UI — typography.js
   Fonts and type sizes as data. Same idea as palettes: a small
   config object, and the tokens are resolved from it.
   ============================================================ */

/* Base sizes in px, at scale 1. resolveTypography multiplies them. */
const BASE = {
  '--k-fs': 12.5, // body, inputs
  '--k-fs-ui': 12, // buttons, menu items, card titles
  '--k-fs-xs': 11.5, // small buttons, table, tabs
  '--k-fs-sm': 10.5, // badges, tooltips, numbers
  '--k-fs-label': 10, // uppercase labels
  '--k-fs-micro': 9.5, // kbd, meta, group labels
  '--k-fs-tiny': 9, // dense footers
  '--k-fs-lg': 13, // large button
}

/**
 * Font families. Each one is a stack, so a missing font falls
 * back without a network request. Only the system stacks are used.
 */
export const FONTS = [
  {
    id: 'system',
    name: 'System UI',
    note: 'The browser default',
    stack: '-apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  {
    id: 'office',
    name: 'Office',
    note: 'Aptos, Segoe, Calibri',
    stack: '"Aptos", "Segoe UI", "Segoe UI Variable", Calibri, Candara, "Helvetica Neue", Arial, sans-serif',
  },
  {
    id: 'grotesk',
    name: 'Grotesk',
    note: 'Inter, Helvetica',
    stack: 'Inter, "Helvetica Neue", Helvetica, "Segoe UI", Arial, sans-serif',
  },
  {
    id: 'humanist',
    name: 'Humanist',
    note: 'Trebuchet, Verdana',
    stack: '"Trebuchet MS", "Lucida Grande", Verdana, "Segoe UI", Tahoma, sans-serif',
  },
  {
    id: 'geometric',
    name: 'Geometric',
    note: 'Avenir, Futura',
    stack: '"Avenir Next", Avenir, Futura, "Century Gothic", "Segoe UI", "Trebuchet MS", sans-serif',
  },
  {
    id: 'rounded',
    name: 'Rounded',
    note: 'SF Rounded, Nunito',
    stack: '"SF Pro Rounded", "Varela Round", Nunito, "Segoe UI", "Trebuchet MS", sans-serif',
  },
  {
    id: 'serif',
    name: 'Serif',
    note: 'Georgia, Iowan',
    stack: 'Georgia, "Iowan Old Style", "Times New Roman", Times, serif',
  },
  {
    id: 'mono',
    name: 'Mono UI',
    note: 'One width, every glyph',
    stack: 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, "Liberation Mono", monospace',
  },
]

/** The code/number font. */
export const MONO_FONTS = [
  {
    id: 'mono',
    name: 'Mono',
    note: 'SF Mono, Menlo',
    stack: 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace',
  },
  {
    id: 'consolas',
    name: 'Consolas',
    note: 'Windows default',
    stack: 'Consolas, "SF Mono", Menlo, "Liberation Mono", monospace',
  },
  {
    id: 'typewriter',
    name: 'Typewriter',
    note: 'Courier, wider',
    stack: '"Courier New", Courier, "Nimbus Mono PS", monospace',
  },
  {
    id: 'tabular',
    name: 'System',
    note: 'UI font, tabular numbers',
    stack: 'var(--k-font)',
  },
]

/** Size scales. 1 = the default 12.5px body. */
export const SCALES = [
  { id: 'micro', name: 'Micro', note: '0.88×', factor: 0.88 },
  { id: 'compact', name: 'Compact', note: '0.94×', factor: 0.94 },
  { id: 'default', name: 'Default', note: '1×', factor: 1 },
  { id: 'comfortable', name: 'Comfort', note: '1.08×', factor: 1.08 },
  { id: 'large', name: 'Large', note: '1.16×', factor: 1.16 },
]

export const DEFAULT_FONT = 'system'
export const DEFAULT_SCALE = 'default'
export const DEFAULT_MONO = 'mono'

export function fontById(id) {
  return FONTS.find((f) => f.id === id) || FONTS.find((f) => f.id === DEFAULT_FONT)
}
export function monoById(id) {
  return MONO_FONTS.find((f) => f.id === id) || MONO_FONTS.find((f) => f.id === DEFAULT_MONO)
}
export function scaleById(id) {
  return SCALES.find((s) => s.id === id) || SCALES.find((s) => s.id === DEFAULT_SCALE)
}

/** Round to 0.1px so the CSS stays short. */
function px(n) {
  return `${Math.round(n * 10) / 10}px`
}

/**
 * Turn a type config into CSS custom properties.
 * config: { font: id|object, scale: id|object, mono: id|object }
 */
export function resolveTypography(config = {}) {
  const font = typeof config.font === 'string' ? fontById(config.font) : config.font || fontById(DEFAULT_FONT)
  const mono = typeof config.mono === 'string' ? monoById(config.mono) : config.mono || monoById(DEFAULT_MONO)
  const scale = typeof config.scale === 'string' ? scaleById(config.scale) : config.scale || scaleById(DEFAULT_SCALE)

  const vars = {
    '--k-font': font.stack,
    '--k-mono': mono.stack,
    '--k-fs-scale': String(scale.factor),
    '--k-lh': scale.factor > 1.05 ? 1.5 : 1.45,
  }
  Object.keys(BASE).forEach((name) => {
    vars[name] = px(BASE[name] * scale.factor)
  })
  return vars
}

/** Write a type config onto an element (default: <html>). Works without React. */
export function applyTypography(config, target) {
  const root = target || (typeof document !== 'undefined' ? document.documentElement : null)
  const font = typeof config.font === 'string' ? fontById(config.font) : config.font || fontById(DEFAULT_FONT)
  const scale = typeof config.scale === 'string' ? scaleById(config.scale) : config.scale || scaleById(DEFAULT_SCALE)
  if (!root) return { font, scale }
  const vars = resolveTypography(config)
  Object.keys(vars).forEach((name) => root.style.setProperty(name, vars[name]))
  root.setAttribute('data-k-font', font.id)
  root.setAttribute('data-k-scale', scale.id)
  return { font, scale }
}
