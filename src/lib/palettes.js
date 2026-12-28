/* ============================================================
   Kinetic UI — palettes.js
   Every palette is five core colors. The rest of the token set
   is mixed from them so a new palette stays a five-line object.
   ============================================================ */

function hexToRgb(hex) {
  let h = String(hex).replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex(rgb) {
  return (
    '#' +
    rgb
      .map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0'))
      .join('')
  )
}

/** Mix two hex colors. t = 0 keeps a, t = 1 keeps b. */
export function mix(a, b, t = 0.5) {
  const A = hexToRgb(a)
  const B = hexToRgb(b)
  return rgbToHex(A.map((v, i) => v * (1 - t) + B[i] * t))
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Text color that stays readable on a filled color. */
export function readableOn(hex, dark = '#11130b') {
  return luminance(hex) > 0.3 ? dark : '#ffffff'
}

/**
 * Palette shape: id, name, group, mode + paper, surface, ink, accent, lime.
 * danger / ok are optional.
 */
export const PALETTES = [
  /* ---------- light ---------- */
  {
    id: 'indigo',
    name: 'Indigo Paper',
    group: 'Light',
    mode: 'light',
    paper: '#f2f2ee',
    surface: '#ffffff',
    ink: '#15171c',
    accent: '#4f46e5',
    lime: '#c9f24b',
  },
  {
    id: 'slate',
    name: 'Slate Studio',
    group: 'Light',
    mode: 'light',
    paper: '#f4f5f7',
    surface: '#ffffff',
    ink: '#14161b',
    accent: '#2f6fed',
    lime: '#bfe36a',
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    group: 'Light',
    mode: 'light',
    paper: '#f7f1ea',
    surface: '#fffdf9',
    ink: '#241b14',
    accent: '#c2542b',
    lime: '#d9df8a',
  },
  {
    id: 'sage',
    name: 'Sage',
    group: 'Light',
    mode: 'light',
    paper: '#f0f3ee',
    surface: '#ffffff',
    ink: '#18201a',
    accent: '#2f7d5c',
    lime: '#d2e788',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    group: 'Light',
    mode: 'light',
    paper: '#eff2f8',
    surface: '#ffffff',
    ink: '#0e1526',
    accent: '#1d4ed8',
    lime: '#b9e05c',
  },
  {
    id: 'rose',
    name: 'Rose Quartz',
    group: 'Light',
    mode: 'light',
    paper: '#faf1f3',
    surface: '#ffffff',
    ink: '#231a1e',
    accent: '#be2f5c',
    lime: '#e8d98f',
  },
  {
    id: 'amber',
    name: 'Amber Ledger',
    group: 'Light',
    mode: 'light',
    paper: '#f8f3e9',
    surface: '#fffdf7',
    ink: '#211c12',
    accent: '#b06a09',
    lime: '#cfe07a',
  },
  {
    id: 'mint',
    name: 'Mint Terminal',
    group: 'Light',
    mode: 'light',
    paper: '#eef6f2',
    surface: '#ffffff',
    ink: '#0d201b',
    accent: '#0f9d78',
    lime: '#c6f24b',
  },
  {
    id: 'violet',
    name: 'Violet Fog',
    group: 'Light',
    mode: 'light',
    paper: '#f4f1fa',
    surface: '#ffffff',
    ink: '#1b1726',
    accent: '#7c3aed',
    lime: '#c9f24b',
  },
  {
    id: 'dune',
    name: 'Dune',
    group: 'Light',
    mode: 'light',
    paper: '#f5f1e6',
    surface: '#fffdf6',
    ink: '#221d10',
    accent: '#9a7513',
    lime: '#dbe08b',
  },
  {
    id: 'mono',
    name: 'Ink & Paper',
    group: 'Light',
    mode: 'light',
    paper: '#f5f5f3',
    surface: '#ffffff',
    ink: '#101112',
    accent: '#26282c',
    lime: '#dcdcd4',
  },

  /* ---------- dark ---------- */
  {
    id: 'midnight',
    name: 'Midnight',
    group: 'Dark',
    mode: 'dark',
    paper: '#0b0d13',
    surface: '#13161e',
    ink: '#eceff6',
    accent: '#7a6cf8',
    lime: '#c9f24b',
  },
  {
    id: 'carbon',
    name: 'Carbon',
    group: 'Dark',
    mode: 'dark',
    paper: '#0b0d0b',
    surface: '#14170f',
    ink: '#edf3e6',
    accent: '#8fe03a',
    lime: '#d8f79a',
  },
  {
    id: 'plum',
    name: 'Neon Plum',
    group: 'Dark',
    mode: 'dark',
    paper: '#0f0a13',
    surface: '#171020',
    ink: '#f1eaf6',
    accent: '#b06cf7',
    lime: '#d4f24b',
  },
  {
    id: 'terminal',
    name: 'Terminal',
    group: 'Dark',
    mode: 'dark',
    paper: '#07100b',
    surface: '#0c1710',
    ink: '#ddf3e4',
    accent: '#22c55e',
    lime: '#b6f24b',
  },
  {
    id: 'rust',
    name: 'Rust',
    group: 'Dark',
    mode: 'dark',
    paper: '#120d0a',
    surface: '#1b1410',
    ink: '#f5ede6',
    accent: '#e4643c',
    lime: '#d9e39b',
  },
  {
    id: 'steel',
    name: 'Cold Steel',
    group: 'Dark',
    mode: 'dark',
    paper: '#0a0e13',
    surface: '#121920',
    ink: '#e5eef6',
    accent: '#38bdf8',
    lime: '#b8e986',
  },
  {
    id: 'cobalt-night',
    name: 'Cobalt Night',
    group: 'Dark',
    mode: 'dark',
    paper: '#080c18',
    surface: '#101627',
    ink: '#e6ecfa',
    accent: '#4f7cff',
    lime: '#bfe36a',
  },
  {
    id: 'copper',
    name: 'Copper Noir',
    group: 'Dark',
    mode: 'dark',
    paper: '#100c0c',
    surface: '#1a1413',
    ink: '#f2e9e6',
    accent: '#e0a06a',
    lime: '#d9df9a',
  },
  {
    id: 'obsidian-rose',
    name: 'Obsidian Rose',
    group: 'Dark',
    mode: 'dark',
    paper: '#0d090c',
    surface: '#171015',
    ink: '#f6ebf0',
    accent: '#f25c8a',
    lime: '#e6d98a',
  },

  /* ---------- vivid ---------- */
  {
    id: 'acid',
    name: 'Acid Pop',
    group: 'Vivid',
    mode: 'light',
    paper: '#f7f7ee',
    surface: '#ffffff',
    ink: '#0c0f0a',
    accent: '#e11d48',
    lime: '#d9f99d',
  },
  {
    id: 'sunshine',
    name: 'Sunshine',
    group: 'Vivid',
    mode: 'light',
    paper: '#fffbe8',
    surface: '#fffdf0',
    ink: '#241f0b',
    accent: '#d98a00',
    lime: '#a3e635',
  },
  {
    id: 'lagoon',
    name: 'Lagoon',
    group: 'Vivid',
    mode: 'light',
    paper: '#ecf7f8',
    surface: '#ffffff',
    ink: '#0a1e21',
    accent: '#0e7490',
    lime: '#b6f24b',
  },
  {
    id: 'plasma',
    name: 'Plasma',
    group: 'Vivid',
    mode: 'dark',
    paper: '#0c0710',
    surface: '#160d1e',
    ink: '#f4e9fb',
    accent: '#ff2e93',
    lime: '#c9f24b',
  },
]

export const DEFAULT_PALETTE = 'indigo'

export function paletteById(id) {
  return PALETTES.find((p) => p.id === id) || PALETTES.find((p) => p.id === DEFAULT_PALETTE)
}

/**
 * Turn a palette into the full CSS custom property map.
 * Call it yourself if you want the tokens as data.
 */
export function resolvePalette(palette) {
  const p = typeof palette === 'string' ? paletteById(palette) : palette
  const dark = p.mode === 'dark'
  const ink = p.ink
  const paper = p.paper
  const surface = p.surface
  const accent = p.accent
  const lime = p.lime || '#c9f24b'
  const danger = p.danger || (dark ? '#f0736b' : '#d14343')
  const ok = p.ok || (dark ? '#3ecf8e' : '#16875a')

  return {
    '--k-ink': ink,
    '--k-ink-soft': mix(ink, paper, 0.42),
    '--k-ink-faint': mix(ink, paper, 0.63),
    '--k-paper': paper,
    '--k-surface': surface,
    '--k-surface-2': mix(surface, paper, 0.35),
    '--k-line': mix(ink, surface, 0.88),
    '--k-line-strong': mix(ink, surface, 0.75),

    '--k-accent': accent,
    '--k-accent-hi': mix(accent, '#ffffff', 0.16),
    '--k-accent-deep': mix(accent, dark ? '#ffffff' : ink, dark ? 0.16 : 0.2),
    '--k-accent-soft': mix(accent, surface, dark ? 0.82 : 0.9),
    '--k-on-accent': readableOn(accent),

    '--k-lime': lime,
    '--k-lime-soft': mix(lime, surface, dark ? 0.82 : 0.86),
    '--k-on-lime': readableOn(lime),

    '--k-danger': danger,
    '--k-danger-soft': mix(danger, surface, 0.88),
    '--k-ok': ok,

    '--k-sunken': mix(ink, surface, dark ? 0.88 : 0.94),
    '--k-pill': dark ? mix(surface, '#ffffff', 0.06) : '#ffffff',
    '--k-row-hover': mix(accent, surface, 0.94),
    '--k-ring': `0 0 0 3px color-mix(in srgb, ${accent} 22%, transparent)`,
    '--k-sheen': dark ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.5)',
    '--k-inner-hi': dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.7)',

    'color-scheme': dark ? 'dark' : 'light',
  }
}
