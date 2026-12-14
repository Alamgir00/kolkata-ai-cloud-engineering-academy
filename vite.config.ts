import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Set VITE_BASE_PATH to '/repository-name/' for GitHub Pages project hosting.
declare const process: { env: Record<string, string | undefined> }
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || '/',
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8787', changeOrigin: true } } },
})
