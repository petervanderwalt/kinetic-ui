import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Project pages serve from /kinetic-ui/. Local dev and preview stay at /.
export default defineConfig(({ command }) => ({
  base: command === 'build' && process.env.GITHUB_ACTIONS ? '/kinetic-ui/' : '/',
  plugins: [react()],
  server: { host: '0.0.0.0', port: 3000, strictPort: true },
}))
