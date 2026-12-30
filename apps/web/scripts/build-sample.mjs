#!/usr/bin/env node
/**
 * The browsable handoff sample for /en/handoff/ — the REAL packet, produced by the
 * REAL app, hosted as static files under public/sample/.
 *
 * THE SUBJECT IS THE TUTORIAL PROJECT — the neutral, non-identifying sample D14's
 * direction asks for, and the same project every screenshot already shows. This
 * script drives the shipped, built studio through its own doors (the ⌘K palette's
 * "Open the YouTube video tutorial project", then Hand off ▸ "Make the folder"), takes the real
 * download, extracts it with macOS's own `ditto` (the same independent-extractor
 * rule apps/studio/e2e/coreflow.spec.ts states), and copies the folder into
 * public/sample/. Nothing is authored here; whatever the app writes is what ships.
 *
 * The folder keeps its own real dated name — a handoff folder's name carries its
 * date by design (the packet's own naming rule) — and handoff.astro imports
 * SAMPLE_PATH from the manifest this script writes, so the page cannot point at a
 * folder that is not there.
 *
 * RE-BUILD POLICY: rerun whenever the tutorial's content or the packet's own
 * format changes (same triggers as capture-screenshots.mjs, whose machinery this
 * reuses). Port 4302 — one over the capture script's 4301, same reasoning.
 */
import { chromium } from '@playwright/test'
import { spawn, spawnSync, execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const WEB_ROOT = resolve(HERE, '..')
const REPO_ROOT = resolve(WEB_ROOT, '../..')
const OUT_ROOT = resolve(WEB_ROOT, 'public/sample')
const MANIFEST = resolve(WEB_ROOT, 'src/assets/sample-manifest.json')

const PORT = 4302
const BASE_URL = `http://localhost:${PORT}`

function buildStudio() {
  const result = spawnSync('pnpm', ['--filter', '@katib/studio', 'build'], { cwd: REPO_ROOT, stdio: 'inherit' })
  if (result.status !== 0) throw new Error(`studio build failed (exit ${result.status ?? 'unknown'})`)
}

async function startPreview() {
  const child = spawn(
    'pnpm',
    ['--filter', '@katib/studio', 'exec', 'vite', 'preview', '--port', String(PORT), '--strictPort'],
    { cwd: REPO_ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
  )
  let output = ''
  child.stdout?.on('data', (c) => (output += c.toString()))
  child.stderr?.on('data', (c) => (output += c.toString()))
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`vite preview exited early. Output:\n${output}`)
    try {
      const res = await fetch(BASE_URL)
      if (res.ok || res.status === 404) return child
    } catch {}
    await new Promise((r) => setTimeout(r, 250))
  }
  child.kill()
  throw new Error(`vite preview never answered at ${BASE_URL}`)
}

async function openTutorial(page) {
  await page.goto('/')
  await page.locator('body').press('ControlOrMeta+k')
  const palette = page.getByRole('dialog', { name: 'Command palette' })
  await palette.waitFor({ state: 'visible', timeout: 10_000 })
  await palette.getByRole('combobox').fill('tutorial')
  await palette.getByRole('option', { name: 'Open the YouTube video tutorial project' }).click()
  await page.locator('.ProseMirror').first().waitFor({ state: 'visible', timeout: 30_000 })
  await page.waitForFunction(
    () => {
      const tree = document.querySelector('[role="tree"][aria-label="Project"]')
      const names = tree ? Array.from(tree.querySelectorAll('[role="treeitem"]')).map((el) => el.textContent || '') : []
      return (
        names.some((n) => n.includes('The word for coffee')) &&
        names.some((n) => n.toLowerCase().includes('newsletter'))
      )
    },
    undefined,
    { timeout: 30_000, polling: 100 },
  )
}

async function makeFolder(page) {
  await page.getByRole('button', { name: /Hand off/ }).first().click()
  await page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 }).waitFor({ state: 'visible', timeout: 10_000 })
  const button = page.getByRole('button', { name: 'Make the folder' })
  await button.waitFor({ state: 'visible', timeout: 10_000 })
  const downloadPromise = page.waitForEvent('download', { timeout: 30_000 })
  await button.click()
  const download = await downloadPromise
  const workDir = mkdtempSync(join(tmpdir(), 'katib-web-sample-'))
  const zipPath = join(workDir, download.suggestedFilename())
  await download.saveAs(zipPath)
  const extractDir = join(workDir, 'out')
  mkdirSync(extractDir, { recursive: true })
  execFileSync('/usr/bin/ditto', ['-x', '-k', zipPath, extractDir])
  const entries = readdirSync(extractDir, { withFileTypes: true }).filter((e) => e.isDirectory())
  if (entries.length !== 1) throw new Error(`expected one extracted folder, found ${entries.length}`)
  return join(extractDir, entries[0].name)
}

async function main() {
  buildStudio()
  const preview = await startPreview()
  let browser
  let folder
  try {
    browser = await chromium.launch()
    const page = await (await browser.newContext({ viewport: { width: 1512, height: 982 }, baseURL: BASE_URL })).newPage()
    await openTutorial(page)
    folder = await makeFolder(page)
  } finally {
    if (browser) await browser.close()
    if (preview.exitCode === null) preview.kill()
  }

  const name = folder.split('/').pop()
  if (existsSync(OUT_ROOT)) rmSync(OUT_ROOT, { recursive: true })
  mkdirSync(OUT_ROOT, { recursive: true })
  cpSync(folder, join(OUT_ROOT, name), { recursive: true })
  writeFileSync(MANIFEST, JSON.stringify({ folder: name, indexPath: `/sample/${name}/start.html` }, null, 2) + '\n')
  console.log(`Sample packet: public/sample/${name}`)
  console.log(`Manifest: src/assets/sample-manifest.json`)
}

main().catch((err) => {
  console.error('\nSample build FAILED.\n')
  console.error(err instanceof Error ? err.stack ?? err.message : err)
  process.exit(1)
})
