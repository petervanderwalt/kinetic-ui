# Kinetic UI

A compact React interface kit: 137 parts, 24 color palettes, 8 font stacks and 5 type sizes.
Every part is built from CSS custom properties, so one provider changes the whole page.

## Install

From a local build of this repo:

```bash
npm run pack        # makes kinetic-ui-0.1.0.tgz in the repo root
npm install /path/to/kinetic-ui-0.1.0.tgz   # in your app
```

React 18 or newer is a peer dependency. The kit has no other dependencies and loads no
network fonts.

## Use

```jsx
import { ThemeProvider, Button, Card, CardHead, CardBody } from 'kinetic-ui'
import 'kinetic-ui/kinetic.css'

export default function App() {
  return (
    <ThemeProvider defaultPalette="indigo" defaultFont="office" defaultScale="compact">
      <Card>
        <CardHead title="Release" />
        <CardBody>
          <Button variant="solid">Save</Button>
        </CardBody>
      </Card>
    </ThemeProvider>
  )
}
```

`ThemeProvider` writes the palette, font and size scale to `<html>` and remembers them in
`localStorage`. Add `<ThemeSwitcher />` anywhere inside the provider to give the user a
floating dock for color and type.

The full theme guide is in `docs/theming.md` in the repo. Read the palette list, tokens
and font ids there.

## What you get

- `import { Button, DataGrid, Kanban, NumberWall, ... } from 'kinetic-ui'` — 137 parts.
- `data` constants for every demo list, such as `PALETTES`, `GRID_ROWS`, `KANBAN_CARDS`.
- `useTheme`, `applyPalette`, `applyTypography`, `resolvePalette` for theming by code.
- `kinetic.css` — all styles, with tokens on `:root`.
- Loose TypeScript declarations in `dist/index.d.ts`.

Hooks and helpers that need React context, such as `useTheme` and `useToast`, must be used
inside their provider (`ThemeProvider`, `ToastProvider`).
