/**
 * The build of the phone's parts page (`e2e/parts/index.html`) for the real-browser checks
 * (ADR 0247 P0). It writes into `dist/parts/` after the studio's own build, so the checks'
 * one `vite preview` serves it beside the studio; the studio's build, its budget and what
 * ships are untouched. The studio's aliases and plugins, less its service worker.
 */
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: '/parts/',
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: { '@': fileURLToPath(new URL('../../src', import.meta.url)) },
  },
  build: {
    outDir: fileURLToPath(new URL('../../dist/parts', import.meta.url)),
    emptyOutDir: true,
  },
})
