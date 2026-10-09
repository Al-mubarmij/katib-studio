/**
 * What every capture set shares (ADR 0151, row web-4): where a picture goes, how it is
 * recorded, the step wrapper that names a failure, and the one-frame settle.
 *
 * A picture lives at `src/assets/shots/<form>/<language>/<name>.png`: `desk` or `phone`,
 * `en` or `ar`. The language is the language of the PROJECT shown. The studio's own chrome
 * is English in both (the display language is not shipped, `apps/studio/e2e/arabic-project.spec.ts`
 * header: "The chrome stays English"), so an Arabic picture shows an Arabic project in the
 * studio as it is today, never an Arabic interface the studio does not have.
 *
 * Every picture is recorded as it is taken; the orchestrator writes `manifest.json` from the
 * record once every set has run, with the inputs' digest beside it.
 */
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { WEB_ROOT } from '../lib/asset-inputs.mjs'

export const OUT_ROOT = resolve(WEB_ROOT, 'src/assets/shots')

/** The standard desk window: the 14-inch MacBook Pro's logical size (Apple's tech specs), at
 *  the ordinary retina scale. The owner's ruling of 2026-08-30 made the wide workspace with
 *  Properties open the standard presentation; the first run at 1280×720 was rejected on sight. */
export const DESK = { viewport: { width: 1512, height: 982 }, deviceScaleFactor: 2 }

/** The phone: Playwright's own Pixel 7 profile, the one `apps/studio/e2e/mobile.spec.ts` already
 *  standardises on (touch, coarse pointer, Android Chrome's user agent), at scale 2 rather than
 *  its 2.625: the site shows a phone picture at most ~400px wide, and 2× fills that sharply. */
export const PHONE_SCALE = 2

/** What every context agrees on, so two runs against one commit match byte for byte. The studio
 *  opens dark (Ink, the shipped default, ADR 0034), the way the site shows it. The clock is
 *  fixed so "Saved 9:30 AM" and every relative time reads the same each run. */
export const CONTEXT_COMMON = {
  locale: 'en-US',
  timezoneId: 'UTC',
  colorScheme: 'dark',
  reducedMotion: 'reduce',
}
export const FIXED_TIME = new Date('2026-10-05T09:30:00Z')

export const PICTURES = []

export function outPath(form, language, name) {
  const file = resolve(OUT_ROOT, form, language, `${name}.png`)
  mkdirSync(dirname(file), { recursive: true })
  return file
}

/** Take the picture, record it. `target` is a page (the viewport) or a locator (the element). */
export async function take(target, { form, language, name, subject }) {
  await target.screenshot({ path: outPath(form, language, name), animations: 'disabled' })
  PICTURES.push({ file: `${form}/${language}/${name}.png`, form, language, subject })
}

/** Fail loudly with the step's name: a wrong or blank picture must never pass. Steps depend on
 *  the state the one before left, so the first failure stops the run. */
export async function step(label, fn) {
  try {
    return await fn()
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    throw new Error(`Capture step failed: ${label}: ${message}`)
  }
}

/** Two animation frames: the editor has re-rendered around a click or a scroll. */
export const settle = (page) =>
  page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

/** A viewport screenshot shows only what is scrolled into the window; `visible` does not say
 *  that, so the shot's subject is checked to sit wholly inside it. */
export async function assertInViewport(page, locator, label) {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  if (!box || !viewport) throw new Error(`${label}: the element has no bounding box, it did not render`)
  const fits = box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height
  if (!fits) {
    throw new Error(
      `${label}: the element sits outside the ${viewport.width}×${viewport.height} window (box ${JSON.stringify(box)})`,
    )
  }
}

/** Every animation finished, a cancelled one counted as finished. */
export const animationsDone = (page) =>
  page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))))
