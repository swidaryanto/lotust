import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// Two pages: the lab index, and the Brim paid beta page at /brim/.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        brim: resolve(import.meta.dirname, 'brim/index.html'),
      },
    },
  },
})
