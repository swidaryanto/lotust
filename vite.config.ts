import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fishTtsApiPlugin } from './vite.fish-tts-plugin'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), fishTtsApiPlugin()],
  server: {
    port: 5175,
    strictPort: true, // never fall back to 5173 / other ports
  },
  preview: {
    port: 5175,
    strictPort: true,
  },
})
