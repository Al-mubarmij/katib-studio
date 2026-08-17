// `vitest/config` re-exports Vite's defineConfig with the `test` field typed —
// so plugins/server/resolve AND the Vitest config coexist without a cast.
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // The workspace packages and the app must share ONE React instance — two copies
    // break hooks silently. pnpm can otherwise resolve a second copy via peer deps.
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // 5175 keeps clear of the Deewan web (5173/5174) and API (8787).
    port: 5175,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    // jsdom lacks the two measuring calls and the Web Animations API; this fills them
    // in so a real-browser behaviour cannot read as a test-only crash. See its header.
    setupFiles: ['./src/testBrowserGaps.ts'],
  },
})
