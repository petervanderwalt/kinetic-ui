# Kinetic UI

A compact React + CSS micro-interaction library. 24 palettes, configurable fonts, 148 components.

- Demo: https://petervanderwalt.github.io/kinetic-ui/
- Package: `kinetic-ui-0.1.0.tgz` (built with `npm run pack`)

## Use

```bash
npm install ./kinetic-ui-0.1.0.tgz
```

```jsx
import { ThemeProvider, Button } from 'kinetic-ui'
import 'kinetic-ui/kinetic.css'
```

See `examples/vite-app` for a working consumer.

## Develop

```bash
npm install
npm run dev      # demo at http://localhost:3000
npm test         # SSR checks against the library build
npm run build    # demo build into dist/
npm run pack     # library tarball
```

## Deploy

Push to `main`. The GitHub Actions workflow builds the demo and publishes it to GitHub Pages.
In the repo settings, set Pages source to "GitHub Actions".
