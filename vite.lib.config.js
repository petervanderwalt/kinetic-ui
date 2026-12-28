import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Library build: one ES module plus one CSS file, React kept external.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: 'src/lib/index.js',
      formats: ['es'],
      fileName: 'kinetic-ui',
      cssFileName: 'kinetic',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom/client'],
    },
  },
})
