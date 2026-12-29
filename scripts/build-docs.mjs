// Builds src/catalog.json: every part exported from src/lib/index.js, with its props read
// from the source signature. Run `node scripts/build-docs.mjs --list` to print a summary.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const libDir = join(root, 'src/lib')
const list = process.argv.includes('--list')

const indexSrc = readFileSync(join(libDir, 'index.js'), 'utf8')
const exported = [] // { name, from }
for (const m of indexSrc.matchAll(/export\s*\{([^}]+)\}\s*from\s*'\.\/([\w.]+)'/g)) {
  for (const part of m[1].split(',')) {
    const name = part.trim().split(/\s+as\s+/).pop().trim()
    if (name) exported.push({ name, from: m[2] })
  }
}

const GROUPS = {
  'Button.jsx': 'Core',
  'Inputs.jsx': 'Core',
  'Nav.jsx': 'Core',
  'Display.jsx': 'Core',
  'Overlays.jsx': 'Core',
  'states.jsx': 'States',
  'formx.jsx': 'Forms',
  'datagrid.jsx': 'Data',
  'command.jsx': 'Data',
  'datetime.jsx': 'Time',
  'charts.jsx': 'Charts',
  'boards.jsx': 'Boards',
  'numbers.jsx': 'Numbers',
  'canvas3d.jsx': 'Canvas',
  'draw.jsx': 'Canvas',
  'esoteric.jsx': 'Curious',
  'routebay.jsx': 'Curious',
  'media.jsx': 'Media',
  'daw.jsx': 'Studio',
  'chat.jsx': 'Chat',
  'devtools.jsx': 'Dev tools',
  'widgets.jsx': 'Widgets',
  'theme.jsx': 'Theme',
  'palettes.js': 'Theme',
  'typography.js': 'Theme',
  'motion.js': 'Theme',
  'icons.jsx': 'Core',
  'layout.jsx': 'Layout',
  'combobox.jsx': 'Forms',
  'colorpicker.jsx': 'Forms',
  'rangeslider.jsx': 'Forms',
  'mention.jsx': 'Forms',
  'radialchart.jsx': 'Charts',
  'funnelchart.jsx': 'Charts',
  'heatmap.jsx': 'Charts',
  'treemap.jsx': 'Charts',
  'notifications.jsx': 'States',
  'bottomsheet.jsx': 'States',
  'pulltorefresh.jsx': 'Motion',
  'motionx.jsx': 'Motion',
  'codeblock.jsx': 'Dev tools',
  'markdown.jsx': 'Dev tools',
  'lightbox.jsx': 'Media',
  'clipboard.jsx': 'Core',
  'fullscreen.jsx': 'Core',
  'printview.jsx': 'Dev tools',
  'a11y.jsx': 'Core',
  'ribbonmenu.jsx': 'Core',
  'wizard.jsx': 'Forms',
  'cropper.jsx': 'Media',
  'richtext.jsx': 'Dev tools',
  'parallax.jsx': 'Motion',
  'scramble.jsx': 'Motion',
  'confetti.jsx': 'Motion',
  'ripple.jsx': 'Motion',
  'springbox.jsx': 'Motion',
  'morph.jsx': 'Motion',
  'wave.jsx': 'Motion',
  'progressring.jsx': 'Widgets',
  'textreveal.jsx': 'Motion',
  'marquee.jsx': 'Motion',
  'flipcard3d.jsx': 'Motion',
  'particlefield.jsx': 'Canvas',
  'aurora.jsx': 'Motion',
  'trail.jsx': 'Motion',
  'elastic.jsx': 'Motion',
  'draglist.jsx': 'Motion',
  'borderbeam.jsx': 'Motion',
  'meteors.jsx': 'Motion',
  'shimmer.jsx': 'Motion',
  'typewriter.jsx': 'Motion',
  'stackedcards.jsx': 'Motion',
  'orbit.jsx': 'Motion',
  'gradienttext.jsx': 'Motion',
  'numberticker.jsx': 'Widgets',
  'filebrowser.jsx': 'Data',
  'weekcalendar.jsx': 'Time',
  'tourbuilder.jsx': 'Forms',
  'chatinput.jsx': 'Chat',
  'colorwheel.jsx': 'Widgets',
  'gantt.jsx': 'Charts',
  'glitch.jsx': 'Motion',
  'neon.jsx': 'Motion',
  'bounce.jsx': 'Motion',
  'hoverreveal.jsx': 'Motion',
  'navbar.jsx': 'Core',
  'footer.jsx': 'Core',
  'cart.jsx': 'Widgets',
  'carousel3d.jsx': 'Motion',
  'kaleidoscope.jsx': 'Canvas',
  'fractaltree.jsx': 'Canvas',
  'audiobars.jsx': 'Media',
  'ladder.jsx': 'Curious',
  'logicgates.jsx': 'Curious',
  'statemachine.jsx': 'Curious',
  'circuitboard.jsx': 'Curious',
  'pipenetwork.jsx': 'Curious',
  'breadboard.jsx': 'Curious',
  'stack.jsx': 'Layout',
  'grid.jsx': 'Layout',
  'container.jsx': 'Layout',
  'divider.jsx': 'Layout',
  'spacer.jsx': 'Layout',
}

let notes = {}
try {
  notes = JSON.parse(readFileSync(join(root, 'src/catalog-notes.json'), 'utf8'))
} catch {
  notes = {}
}

// Splits text on top-level commas only.
function splitTop(text) {
  const out = []
  let depth = 0
  let quote = null
  let cur = ''
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const prev = text[i - 1]
    if (quote) {
      cur += ch
      if (ch === quote && prev !== '\\') quote = null
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; cur += ch; continue }
    if ('([{'.includes(ch)) depth++
    if (')]}'.includes(ch)) depth--
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; continue }
    cur += ch
  }
  if (cur.trim()) out.push(cur)
  return out
}

// Reads a balanced (...) block that starts at text[start] === '('.
function readParens(text, start) {
  let depth = 0
  let quote = null
  for (let i = start; i < text.length; i++) {
    const ch = text[i]
    const prev = text[i - 1]
    if (quote) { if (ch === quote && prev !== '\\') quote = null; continue }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue }
    if (ch === '(') depth++
    if (ch === ')') { depth--; if (depth === 0) return text.slice(start + 1, i) }
  }
  return ''
}

function clean(v) {
  const s = v.replace(/\s+/g, ' ').trim()
  return s.length > 46 ? s.slice(0, 43) + '...' : s
}

function parseProps(paramText) {
    const props = []
    let rest = false
    for (const raw of splitTop(paramText)) {
      const t = raw.trim()
      if (!t) continue
      if (t.startsWith('...')) { rest = true; continue }
      if (t.startsWith('{')) {
        // Nested destructure in a prop default is uncommon; report as a grouped prop.
        props.push({ name: '{…}', def: '', required: false, grouped: true })
        continue
      }
      const m = t.match(/^([A-Za-z_$][\w$]*)\s*(?:=\s*([\s\S]+))?$/)
      if (!m) continue
      const [, name, def] = m
      if (name === 'props') continue
      props.push({ name, def: def ? clean(def) : '', required: !def })
    }
    return { props, rest }
  }

const fileCache = {}
const entries = []
const data = []
const helpers = []

for (const { name, from } of exported) {
  const file = from.replace(/\.js$/, '.jsx').replace(/^palettes\.jsx$/, 'palettes.js')
  const path = join(libDir, from)
  if (!(from in fileCache)) {
    try { fileCache[from] = readFileSync(path, 'utf8') } catch { fileCache[from] = '' }
  }
  const src = fileCache[from]
  const group = GROUPS[from] || 'Other'

  const fnRe = new RegExp(`export\\s+function\\s+${name}\\s*\\(`)
  const frRe = new RegExp(`export\\s+const\\s+${name}\\s*=\\s*(?:forwardRef\\()?function\\s*[\\w$]*\\s*\\(`)
  let m = src.match(fnRe) || src.match(frRe)
  let arrow = null
  if (!m) {
    const ar = src.match(new RegExp(`export\\s+const\\s+${name}\\s*=\\s*(?:memo\\()?\\s*(?:\\(([^)]*)\\)|([A-Za-z_$][\\w$]*))\\s*=>`))
    if (ar) arrow = ar
  }

  if (m) {
    const at = m.index + m[0].length
    const params = readParens(src, at - 1)
    // First top-level param is the props object; skip a second `ref` param.
    const first = splitTop(params)[0] || ''
    const inner = first.trim().startsWith('{') ? first.trim().replace(/^\{/, '') : ''
    const parsed = inner
      ? parseProps(inner.slice(0, inner.lastIndexOf('}') > 0 ? inner.lastIndexOf('}') : undefined))
      : { props: [], rest: /^[A-Za-z_$][\w$]*$/.test(first.trim()) }
    entries.push({ name, file: from, group, props: parsed.props, rest: parsed.rest, blurb: notes[name] || '' })
  } else if (entryIsConstant(src, name)) {
    if (/^[A-Z][A-Z0-9_]*$/.test(name)) data.push({ name, file: from, group, blurb: notes[name] || '' })
    else helpers.push({ name, file: from, group, blurb: notes[name] || '' })
  } else if (arrow) {
    entries.push({ name, file: from, group, props: [], rest: false, blurb: notes[name] || '' })
  }
}

// Lower-case exports are hooks and functions, not components.
const comps = entries.filter((e) => /^[A-Z]/.test(e.name))
for (const e of entries.filter((e) => !/^[A-Z]/.test(e.name))) {
  helpers.push({ name: e.name, file: e.file, group: e.group, blurb: e.blurb })
}

function entryIsConstant(src, name) {
  return new RegExp(`export\\s+const\\s+${name}\\b`).test(src) && !new RegExp(`export\\s+(?:function|const)\\s+${name}\\s*=\\s*(?:forwardRef|memo)\\b`).test(src)
}

const catalog = {
  components: comps.sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name)),
  data: data.sort((a, b) => a.name.localeCompare(b.name)),
  helpers: helpers.sort((a, b) => a.name.localeCompare(b.name)),
}
writeFileSync(join(root, 'src/catalog.json'), JSON.stringify(catalog, null, 1) + '\n')

if (list) {
  for (const e of catalog.components) {
    console.log(`${e.group} | ${e.name}(${e.props.map((p) => p.name + (p.def ? '=' + p.def : '')).join(', ')})`)
  }
  console.log('DATA:', catalog.data.map((d) => d.name).join(', '))
  console.log('HELPERS:', catalog.helpers.map((d) => d.name).join(', '))
}
console.log(`catalog: ${catalog.components.length} components, ${catalog.data.length} data exports, ${catalog.helpers.length} helpers`)
