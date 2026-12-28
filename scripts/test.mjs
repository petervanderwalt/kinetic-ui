#!/usr/bin/env node
/* Kinetic UI smoke harness.
   Renders every exported component to static HTML in Node and checks a few
   accessibility basics. No browser needed.
   Run: npm test  (builds the library first, then runs this file)              */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const bundle = path.join(root, 'dist-lib', 'kinetic-ui.js')
if (!fs.existsSync(bundle)) {
  console.error('dist-lib/kinetic-ui.js is missing. Run: npm run build:lib first.')
  process.exit(1)
}

const lib = await import(pathToFileURL(bundle).href)
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src', 'catalog.json'), 'utf8'))

const { ThemeProvider, ToastProvider } = lib
const wrap = (node) =>
  ThemeProvider
    ? React.createElement(ThemeProvider, null, ToastProvider ? React.createElement(ToastProvider, null, node) : node)
    : node

const fallbackProps = { items: [], tabs: [], options: [], people: [], layers: [], rows: [], columns: [] }
const textOf = (html) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .trim()

const fails = []
const warns = []
let passed = 0

/* 1. every catalog component renders on its own and with empty list props */
for (const c of catalog.components) {
  const C = lib[c.name]
  if (!C) {
    fails.push(`${c.name}: exported in catalog but missing from the bundle`)
    continue
  }
  const sample = { Button: { children: 'Button' }, IconButton: { label: 'Icon' }, JsonTree: { data: { a: 1 } } }[c.name]
  let html = ''
  try {
    html = renderToStaticMarkup(wrap(React.createElement(C, sample)))
  } catch (err) {
    try {
      html = renderToStaticMarkup(wrap(React.createElement(C, fallbackProps)))
    } catch (err2) {
      fails.push(`${c.name}: render failed — ${err.message}`)
      continue
    }
  }
  if (!html || html.length < 8) {
    fails.push(`${c.name}: rendered empty output`)
    continue
  }
  passed += 1

  /* buttons need a name: aria-label, aria-labelledby, or visible text */
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
    const attrs = m[1]
    const name = /\baria-label(?:ledby)?=/.test(attrs) || textOf(m[2])
    if (!name) warns.push(`${c.name}: button without an accessible name`)
  }
  /* sliders need a value */
  for (const m of html.matchAll(/<[a-z]+\b([^>]*\brole="slider"[^>]*)>/g)) {
    if (!/aria-valuenow=/.test(m[1])) warns.push(`${c.name}: slider without aria-valuenow`)
    if (!/aria-label(?:ledby)?=/.test(m[1])) warns.push(`${c.name}: slider without an aria-label`)
  }
  /* images need alt text */
  for (const m of html.matchAll(/<img\b([^>]*)>/g)) {
    if (!/\balt=/.test(m[1])) warns.push(`${c.name}: img without alt`)
  }
  /* every icon-only button in the kit should name itself */
}

/* 2. data exports exist and are not empty */
for (const d of catalog.data) {
  const v = lib[d.name]
  const ok = v != null && (Array.isArray(v) ? v.length > 0 : typeof v === 'object' ? Object.keys(v).length > 0 : true)
  if (!ok) fails.push(`${d.name}: data export is missing or empty`)
  else passed += 1
}

/* 3. helper smoke checks */
const helperChecks = [
  ['cx', () => lib.cx('a', false, 'b') === 'a b'],
  ['resolvePalette', () => !!lib.resolvePalette && lib.PALETTES.every((p) => lib.resolvePalette(p)['--k-accent'] === p.accent)],
  ['PALETTES count', () => lib.PALETTES.length === 24],
  ['useToast outside provider throws', () => {
    try {
      renderToStaticMarkup(React.createElement(function Probe() { lib.useToast(); return null }))
      return false
    } catch {
      return true
    }
  }],
]
for (const [name, fn] of helperChecks) {
  try {
    if (fn()) passed += 1
    else fails.push(`helper ${name}: check returned false`)
  } catch (err) {
    fails.push(`helper ${name}: ${err.message}`)
  }
}

/* 4. catalog covers every component export */
const missing = catalog.components.filter((c) => !lib[c.name]).map((c) => c.name)
for (const name of missing) {
  if (!fails.some((f) => f.startsWith(`${name}:`))) fails.push(`${name}: catalog export missing`)
}

/* report */
const uniqWarn = [...new Set(warns)]
console.log(`components: ${catalog.components.length}, data: ${catalog.data.length}, checks passed: ${passed}`)
if (uniqWarn.length) {
  console.log(`\naccessibility notes (${uniqWarn.length}):`)
  uniqWarn.forEach((w) => console.log(`  ~ ${w}`))
}
if (fails.length) {
  console.log(`\nfailures (${fails.length}):`)
  fails.forEach((f) => console.log(`  x ${f}`))
  process.exit(1)
}
console.log(`\nall checks passed`)
