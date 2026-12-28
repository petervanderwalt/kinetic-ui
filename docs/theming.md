# Theming — Kinetic UI

Every color and every type size in Kinetic UI comes from a CSS custom property.
A **palette** is one object that fills the color properties. A **type config** fills the
font and size properties. Change either, and the whole interface changes: buttons, inputs,
tables, menus, shadows, focus rings and the cursor spotlight.

24 palettes, 8 font faces and 5 size scales ship with the library.

---

## 1. Quick start (React)

```jsx
import { ThemeProvider, ThemeSwitcher, Button } from 'kinetic-ui'

export default function App() {
  return (
    <ThemeProvider defaultPalette="indigo">
      <div className="k-scope">
        <Button variant="solid">Save</Button>
        <ThemeSwitcher />
      </div>
    </ThemeProvider>
  )
}
```

`ThemeProvider` writes the palette to `<html>`, so one provider covers the page, portals
and the toast layer. It also saves the choice in `localStorage` under `kinetic.palette`.

Props:

| Prop             | Type    | Default    | Meaning                                  |
| ---------------- | ------- | ---------- | ---------------------------------------- |
| `defaultPalette` | string  | `"indigo"` | Palette id used on the first visit.      |
| `palette`        | string  | —          | Start on this id and ignore saved state. |

The color keys are listed in section 9. For fonts, read section 6.

## 2. Read and change the palette

```jsx
import { useTheme } from 'kinetic-ui'

function Toolbar() {
  const { palette, paletteId, setPalette, palettes } = useTheme()

  return (
    <>
      <span>{palette.name}</span>
      <button onClick={() => setPalette('midnight')}>Night</button>
      {palettes.map((p) => (
        <button key={p.id} onClick={() => setPalette(p.id)}>
          {p.name}
        </button>
      ))}
    </>
  )
}
```

## 3. Without React

```js
import { applyPalette } from 'kinetic-ui'

applyPalette('terminal')                       // by id
applyPalette({ id: 'brand', /* … see below */ }) // by object
```

Pass a second argument to theme only one part of a page:

```js
applyPalette('plum', document.querySelector('#preview'))
```

The call sets `data-k-palette` and `data-k-mode` on the target, so you can style per
palette in plain CSS:

```css
[data-k-mode='dark'] .my-panel { border-color: #fff3; }
```

## 4. Build your own palette

A palette needs only five core colors. The other tokens are mixed from them.

```js
import { applyPalette, resolvePalette } from 'kinetic-ui'

const brand = {
  id: 'brand',
  name: 'Brand',
  group: 'Mine',   // only used to group the widget
  mode: 'light',   // 'light' | 'dark'
  paper: '#f4f2ff',
  surface: '#ffffff',
  ink: '#171425',
  accent: '#5b21b6',
  lime: '#d7f56a',
}

applyPalette(brand)
console.log(resolvePalette(brand)) // the full token map
```

Extras you can set: `danger`, `ok`. Leave them out to get the defaults.

## 5. Tokens

`resolvePalette` returns these keys. Each one is a CSS custom property.

| Token              | Role                                              |
| ------------------ | ------------------------------------------------- |
| `--k-paper`        | Page background                                   |
| `--k-surface`      | Card, input, menu background                      |
| `--k-surface-2`    | Quiet surface: table heads, console bars          |
| `--k-sunken`       | Wells: segmented track, progress track, badges    |
| `--k-pill`         | Raised knobs: switch, slider thumb, segment pill  |
| `--k-ink`          | Main text                                         |
| `--k-ink-soft`     | Secondary text                                    |
| `--k-ink-faint`    | Hints, numbers, placeholders                      |
| `--k-line`         | Hairline border                                   |
| `--k-line-strong`  | Border on controls                                |
| `--k-accent`       | Primary action color                              |
| `--k-accent-hi`    | Top of the primary gradient, hover                |
| `--k-accent-deep`  | Bottom border, soft-button text                   |
| `--k-accent-soft`  | Tinted background, menu hover                     |
| `--k-on-accent`    | Text on accent fills                              |
| `--k-lime`         | Second signal color                               |
| `--k-lime-soft`    | Lime badge background                             |
| `--k-on-lime`      | Text on lime fills                                |
| `--k-danger`       | Destructive action                                |
| `--k-danger-soft`  | Destructive tint                                  |
| `--k-ok`           | Success dot                                       |
| `--k-row-hover`    | Table and list row hover                          |
| `--k-ring`         | Focus ring shadow                                 |
| `--k-sheen`        | Cursor spotlight highlight                        |
| `--k-inner-hi`     | Inner top highlight on buttons and controls       |

## 6. Fonts and type sizes

The type config is separate from the palette, so one palette works with any font.

```jsx
import { ThemeProvider, ThemeSwitcher, applyTypography } from 'kinetic-ui'

<ThemeProvider defaultPalette="indigo" defaultFont="office" defaultScale="compact">
  <App />
  <ThemeSwitcher />   {/* Color tab and Type tab */}
</ThemeProvider>

// without React
applyTypography({ font: 'serif', scale: 'large', mono: 'consolas' })
```

Read and change it with `useTheme`:

```jsx
const {
  font, fontId, setFont, fonts,
  scale, scaleId, setScale, scales,
  mono, monoId, setMono, monos,
} = useTheme()

setFont('grotesk')
setScale('comfortable')
setMono('typewriter')
```

Saved keys: `kinetic.font`, `kinetic.scale`, `kinetic.mono`. The provider sets
`data-k-font`, `data-k-scale` and `data-k-mono` on `<html>` for CSS hooks.

### Font ids

`system`, `office` (Aptos, Segoe, Calibri), `grotesk` (Inter, Helvetica),
`humanist` (Trebuchet, Verdana), `geometric` (Avenir, Futura), `rounded` (SF Rounded,
Nunito), `serif` (Georgia), `mono`.

Each face is a font stack of fonts that are already on the machine. Nothing is downloaded,
so the page has no extra requests and the first paint keeps its font.

### Size scales

`micro` 0.88×, `compact` 0.94×, `default` 1×, `comfortable` 1.08×, `large` 1.16×.

A scale multiplies every size token. The body is 12.5px at 1×.

### Code font ids

`mono` (SF Mono, Menlo), `consolas`, `typewriter` (Courier), `tabular` (the UI font).

### Type tokens

| Token           | At 1×   | Used for                             |
| --------------- | ------- | ------------------------------------ |
| `--k-font`      | stack   | All UI text                          |
| `--k-mono`      | stack   | Code, numbers, `Kbd`, meta           |
| `--k-fs`        | 12.5px  | Body, inputs                         |
| `--k-fs-ui`     | 12px    | Buttons, menu items, card titles     |
| `--k-fs-xs`     | 11.5px  | Small buttons, table, tabs           |
| `--k-fs-sm`     | 10.5px  | Badges, tooltips, numbers            |
| `--k-fs-label`  | 10px    | Uppercase labels                     |
| `--k-fs-micro`  | 9.5px   | `Kbd`, group labels, meta            |
| `--k-fs-tiny`   | 9px     | Dense footers                        |
| `--k-fs-lg`     | 13px    | Large button                         |
| `--k-lh`        | 1.45    | Line height (1.5 on larger scales)   |

### A custom face

```css
:root {
  --k-font: "Your Font", "Segoe UI", sans-serif;
  --k-mono: "Your Mono", monospace;
}
```

Or keep the font on a wrapper only:

```css
.report { --k-font: Georgia, serif; --k-fs: 14px; }
```

`resolveTypography({ font, scale, mono })` returns the full token map if you need the
values in JavaScript.

## 7. CSS-only override

You do not need JavaScript. Set the tokens on `:root` (or any wrapper) in your own CSS,
after `kinetic.css`:

```css
:root {
  --k-accent: #0e7490;
  --k-accent-hi: #1293b3;
  --k-accent-soft: #e6f4f7;
  --k-paper: #eef7f8;
  --k-sheen: rgba(255, 255, 255, 0.5);
}
```

Tokens that you do not set keep their default value from `kinetic.css`.

## 8. The widget

`<ThemeSwitcher />` is the floating theme dock.

| Prop         | Type              | Default     | Meaning                                |
| ------------ | ----------------- | ----------- | -------------------------------------- |
| `side`       | `"left" \| "right"` | `"left"`  | Which corner the dock sits in.         |
| `openLabel`  | string            | `"Theme"`   | Accessible name of the panel.          |

It shows the active palette and font name, has a **Color** tab and a **Type** tab, closes
on `Escape` or on a pick, and animates with the library spring curve.

Use the parts alone in a page card:

```jsx
<PaletteGrid onPick={(id) => …} />
<TypePanel onPick={(id) => …} />
```

## 9. Palette ids

Light: `indigo`, `slate`, `terracotta`, `sage`, `cobalt`, `rose`, `amber`, `mint`,
`violet`, `dune`, `mono`

Dark: `midnight`, `carbon`, `plum`, `terminal`, `rust`, `steel`, `cobalt-night`,
`copper`, `obsidian-rose`

Vivid: `acid`, `sunshine`, `lagoon`, `plasma`

Read the full list in code with `PALETTES`; each item also carries `mode` and `group`.
