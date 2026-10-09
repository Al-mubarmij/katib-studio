/**
 * The built studio, served for the capture (ADR 0151, row web-4).
 *
 * Serves the BUILT app, never the dev server: `apps/studio/e2e/playwright.config.ts` says
 * why in its own header (the dev server's service worker is off by design, so only
 * `vite build` + `vite preview` shows what a writer actually gets). The same two steps, on
 * the capture's own port. 4301 is free of every port the repository claims (`.claude/launch.json`:
 * 8787, 5173, 5175, 4173, 4322, 5176; the studio's e2e config: 4300).
 */
import { spawn, spawnSync } from 'node:child_process'
import { REPO_ROOT } from './asset-inputs.mjs'

export const PORT = 4301
export const BASE_URL = `http://localhost:${PORT}`

export function buildStudio() {
  console.log('Building the studio (pnpm --filter @katib/studio build)…')
  const result = spawnSync('pnpm', ['--filter', '@katib/studio', 'build'], { cwd: REPO_ROOT, stdio: 'inherit' })
  if (result.status !== 0) {
    throw new Error(`studio build failed (exit ${result.status ?? 'unknown'}): fix the build before capturing.`)
  }
}

/** `vite preview`, waited on until it answers rather than for a guessed number of seconds. */
export async function startPreview() {
  const child = spawn(
    'pnpm',
    ['--filter', '@katib/studio', 'exec', 'vite', 'preview', '--port', String(PORT), '--strictPort'],
    { cwd: REPO_ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
  )
  let output = ''
  child.stdout?.on('data', (chunk) => (output += chunk.toString()))
  child.stderr?.on('data', (chunk) => (output += chunk.toString()))

  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`vite preview exited early (code ${child.exitCode}). Output:\n${output}`)
    try {
      const res = await fetch(BASE_URL)
      if (res.ok || res.status === 404) return child
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  child.kill()
  throw new Error(`vite preview never answered at ${BASE_URL} within 30s. Output:\n${output}`)
}

export function stopPreview(child) {
  if (child && child.exitCode === null) child.kill()
}
