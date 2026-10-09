#!/usr/bin/env node
/**
 * The site's product pictures, taken from the real, built studio (ADR 0151, row web-4).
 *
 *   pnpm --filter @katib/web run shots                  all four sets, then the crops and the manifest
 *   node scripts/capture-screenshots.mjs --only=phone-ar  one set, to look at (no manifest written)
 *   node scripts/capture-screenshots.mjs --no-build       reuse the studio's last build
 *
 * FOUR SETS: the desk and the phone, each for an English project and an Arabic one, in dark, the
 * way the site shows the studio (Ink is the studio's shipped default, ADR 0034). The subject is
 * always a project the app seeds or a writer makes, never fixture data written here:
 *   desk-en    the tutorial project (shots/desk.mjs)        → src/assets/shots/desk/en/
 *   desk-ar    a new Arabic project, the tutorial's own Arabic opening written in → desk/ar/
 *   phone-en   the tutorial project on a phone (shots/phone.mjs) → phone/en/
 *   phone-ar   a new Arabic project on a phone                 → phone/ar/
 * Pictures are therefore never hand-made: `pnpm run assets` fails the site's gate on a picture the
 * manifest does not hold or one that was edited, and prints a note, with the age, when the studio's
 * source has moved since the capture (scripts/lib/asset-inputs.mjs).
 *
 * SERVES THE BUILT APP, NEVER THE DEV SERVER (scripts/lib/studio-server.mjs).
 *
 * DETERMINISM. The clock is fixed, the locale and time zone are fixed, motion is reduced and
 * the colour scheme is dark, so two captures of one commit match. Every wait is Playwright's own
 * actionability polling or a `waitFor` on a DOM condition; the only timed waits are the writer's
 * pace between typed lines (`PACE`), which the studio's own phone checks use for the same reason.
 *
 * FAILS FAST. Each shot depends on the state the one before left, so a failure stops the run at
 * the step that failed and names it. A capture that silently produces a blank picture is worse
 * than one that stops.
 *
 * RE-CAPTURE. When the site next needs current pictures (`pnpm run assets` prints their age): run `shots`,
 * look at what changed (git diff --stat on src/assets/shots), commit the pictures and the manifest.
 *
 * Needs `@playwright/test` and a Chromium for it (`pnpm --filter @katib/web exec playwright install
 * chromium` once), and macOS's `/usr/bin/ditto` for the one picture that opens a real extracted
 * Hand off folder (this repository is local-only on a Mac; `apps/studio/e2e/helpers.ts` extractZip
 * uses the platform's own tool the same way).
 */
import { chromium, devices } from '@playwright/test'
import { execFileSync, execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import sharp from 'sharp'
import { cropAll } from './crop-shots.mjs'
import { REPO_ROOT, shotInputsDigest } from './lib/asset-inputs.mjs'
import { BASE_URL, buildStudio, startPreview, stopPreview } from './lib/studio-server.mjs'
import { CONTEXT_COMMON, DESK, FIXED_TIME, OUT_ROOT, PHONE_SCALE, PICTURES, step } from './shots/common.mjs'
import { captureDeskArabic, captureDeskEnglish, makeTheFolder } from './shots/desk.mjs'
import { captureHandoffIndexOnPhone, capturePhoneArabic, capturePhoneEnglish } from './shots/phone.mjs'

const ALL_SETS = ['desk-en', 'desk-ar', 'phone-en', 'phone-ar']
const args = process.argv.slice(2)
const only = args.find((a) => a.startsWith('--only='))?.slice('--only='.length).split(',')
const sets = only ?? ALL_SETS
const fullRun = sets.length === ALL_SETS.length && ALL_SETS.every((s) => sets.includes(s))
for (const s of sets) if (!ALL_SETS.includes(s)) throw new Error(`unknown set "${s}"; the sets are ${ALL_SETS.join(', ')}`)

const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com'])
const PHONE = { ...devices['Pixel 7'], deviceScaleFactor: PHONE_SCALE }

/** A fresh context holds a fresh IndexedDB: each set starts on an empty studio. */
async function newContext(browser, options) {
  const context = await browser.newContext({ ...options, ...CONTEXT_COMMON, baseURL: BASE_URL })
  await context.clock.setFixedTime(FIXED_TIME)
  // The studio asks its account server (share.katibstudio.com) a question when it opens. A
  // capture is the studio alone: the one outside host it keeps is the font stylesheet its
  // index.html names. Everything else is refused, so a picture never depends on, or touches,
  // a live server.
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url())
    const local = url.protocol !== 'http:' && url.protocol !== 'https:'
    return local || url.hostname === 'localhost' || FONT_HOSTS.has(url.hostname) ? route.continue() : route.abort()
  })
  return context
}

async function writeManifest() {
  const pictures = []
  for (const picture of [...PICTURES, ...(await cropAll().then((c) => c.map((x) => ({ ...x, form: 'desk', language: 'en', subject: 'a focused crop of the full workspace picture' }))))]) {
    const bytes = readFileSync(resolve(OUT_ROOT, picture.file))
    const meta = await sharp(bytes).metadata()
    pictures.push({
      file: picture.file,
      form: picture.form,
      language: picture.language,
      subject: picture.subject,
      ...(picture.derivedFrom ? { derivedFrom: picture.derivedFrom } : {}),
      width: meta.width,
      height: meta.height,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    })
  }
  pictures.sort((a, b) => a.file.localeCompare(b.file))
  const dirty = execSync('git status --porcelain -- apps/studio packages', { cwd: REPO_ROOT }).toString().trim().length > 0
  const manifest = {
    capturedOn: new Date().toISOString().slice(0, 10),
    commit: execSync('git rev-parse --short HEAD', { cwd: REPO_ROOT }).toString().trim() + (dirty ? '+uncommitted' : ''),
    inputs: shotInputsDigest(),
    theme: 'ink',
    clock: FIXED_TIME.toISOString(),
    desk: { ...DESK.viewport, scale: DESK.deviceScaleFactor },
    phone: { device: 'Pixel 7', width: PHONE.viewport.width, height: PHONE.viewport.height, scale: PHONE_SCALE },
    pictures,
  }
  writeFileSync(resolve(OUT_ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
  return manifest
}

async function main() {
  if (!args.includes('--no-build')) buildStudio()
  if (fullRun) {
    // A full run owns the whole tree: nothing stale, nothing hand-placed survives it.
    for (const dir of ['desk', 'phone']) rmSync(resolve(OUT_ROOT, dir), { recursive: true, force: true })
  }
  const preview = await startPreview()
  const workDir = mkdtempSync(join(tmpdir(), 'katib-web-shots-'))
  let browser
  try {
    browser = await chromium.launch()

    let indexPath = null
    if (sets.includes('desk-en')) {
      const context = await newContext(browser, DESK)
      const page = await context.newPage()
      await captureDeskEnglish(page, step)
      if (sets.includes('phone-en')) {
        // The Hand off view is open on the tutorial: make the real folder, and unpack it with the
        // operating system's own tool, not the app's.
        const zipPath = await step('make the folder', () => makeTheFolder(page, (name) => join(workDir, name)))
        const extractDir = join(workDir, 'out')
        mkdirSync(extractDir, { recursive: true })
        execFileSync('/usr/bin/ditto', ['-x', '-k', zipPath, extractDir])
        indexPath = findFile(extractDir, '00-START-HERE.html')
        if (!indexPath) throw new Error(`the extracted folder has no 00-START-HERE.html under ${extractDir}`)
      }
      await context.close()
    }
    if (sets.includes('desk-ar')) {
      const context = await newContext(browser, DESK)
      await captureDeskArabic(await context.newPage(), step)
      await context.close()
    }
    if (sets.includes('phone-en')) {
      const context = await newContext(browser, PHONE)
      await capturePhoneEnglish(context, step)
      await context.close()
      if (indexPath) await captureHandoffIndexOnPhone(browser, { ...PHONE, ...CONTEXT_COMMON }, indexPath, step)
    }
    if (sets.includes('phone-ar')) {
      const context = await newContext(browser, PHONE)
      await capturePhoneArabic(context, step)
      await context.close()
    }
  } finally {
    if (browser) await browser.close()
    stopPreview(preview)
    rmSync(workDir, { recursive: true, force: true })
  }

  if (fullRun) {
    const manifest = await writeManifest()
    console.log(`Captured ${manifest.pictures.length} picture(s) into ${OUT_ROOT}; manifest written (${manifest.inputs.slice(0, 19)}…).`)
  } else {
    console.log(`Captured ${PICTURES.length} picture(s) from ${sets.join(', ')}. A partial run writes no manifest.`)
  }
}

function findFile(dir, name) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      const found = findFile(full, name)
      if (found) return found
    } else if (entry.name === name) return full
  }
  return null
}

main().catch((err) => {
  console.error('\nScreenshot capture FAILED.\n')
  console.error(err instanceof Error ? (err.stack ?? err.message) : err)
  process.exit(1)
})
