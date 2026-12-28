// Assembles package/ from dist-lib/ so that `npm pack ./package` makes an installable tarball.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'package')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

execFileSync('npx', ['vite', 'build', '--config', 'vite.lib.config.js'], { cwd: root, stdio: 'inherit' })

rmSync(out, { recursive: true, force: true })
mkdirSync(join(out, 'dist'), { recursive: true })
cpSync(join(root, 'dist-lib'), join(out, 'dist'), { recursive: true })

// Type declarations generated from the export list in src/lib/index.js.
const src = readFileSync(join(root, 'src/lib/index.js'), 'utf8')
const names = []
for (const m of src.matchAll(/export\s*\{([^}]+)\}\s*from/g)) {
  for (const part of m[1].split(',')) {
    const name = part.trim().split(/\s+as\s+/).pop().trim()
    if (name && !names.includes(name)) names.push(name)
  }
}

const lines = [
  "import type { ComponentType } from 'react'",
  '',
  '// Loose types: every component accepts any props and any data constant has `any` items.',
]
for (const name of names) {
  if (/^[A-Z][A-Z0-9_]+$/.test(name)) lines.push(`export const ${name}: ReadonlyArray<any>`)
  else if (/^[A-Z]/.test(name)) lines.push(`export const ${name}: ComponentType<any>`)
  else lines.push(`export const ${name}: (...args: any[]) => any`)
}
writeFileSync(join(out, 'dist/index.d.ts'), lines.join('\n') + '\n')

const manifest = {
  name: pkg.name,
  version: pkg.version,
  description: 'A compact React interface kit with motion, 24 palettes and configurable fonts.',
  type: 'module',
  license: 'UNLICENSED',
  sideEffects: ['**/*.css'],
  main: './dist/kinetic-ui.js',
  module: './dist/kinetic-ui.js',
  types: './dist/index.d.ts',
  exports: {
    '.': { types: './dist/index.d.ts', import: './dist/kinetic-ui.js' },
    './kinetic.css': './dist/kinetic.css',
    './styles.css': './dist/kinetic.css',
    './package.json': './package.json',
  },
  files: ['dist', 'README.md'],
  peerDependencies: { react: '>=18', 'react-dom': '>=18' },
}
writeFileSync(join(out, 'package.json'), JSON.stringify(manifest, null, 2) + '\n')
cpSync(join(root, 'docs/package-readme.md'), join(out, 'README.md'))

console.log(`package/ ready: ${names.length} exports, v${pkg.version}`)
