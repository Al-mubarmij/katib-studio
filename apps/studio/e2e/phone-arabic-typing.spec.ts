/**
 * THE ARABIC TYPING QUALIFICATION, ON A PHONE (VD-1, ADR 0257; grounding §11). The desk's
 * half, and the harness both share, are `arabicTypingQualification.spec.ts` and
 * `typingQualification.ts`.
 *
 * A phone's keyboard commits a word at a time, and Gboard composes each word underlined
 * before it commits it; the caret goes where a finger taps; Backspace takes back what the
 * keyboard put in. Every case runs in a plain textarea first, the positive control, then in an
 * empty paragraph of an Arabic project's page, and the page must match the textarea after
 * every step. In the Pixel 7 profile (Chromium) and the iPhone 13 profile (WebKit), at the
 * profile's own window.
 *
 * What emulation cannot show is a real keyboard's timing, its suggestions and autocorrect.
 * HANDOFF 7 keeps a real Android phone with its stock keyboard for that, with a mark on.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProjectByTouch, openStudio } from './phoneHelpers'
import {
  LINES,
  SETTLE,
  openControl,
  pageField,
  pageSetting,
  paragraphAtCaret,
  qualify,
  wordMiddles,
  type Case,
  type LineName,
  type Way,
} from './typingQualification'

async function check(page: Page, body: Case): Promise<void> {
  await openStudio(page)
  await newProjectByTouch(page, 'YouTube video', 'Arabic')
  const first = page.locator('.ProseMirror .pc-para').first()
  await first.tap()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.waitForTimeout(SETTLE)
  const index = await paragraphAtCaret(page)
  expect(index, 'the caret is in a paragraph').toBeGreaterThanOrEqual(0)
  await expect(page.locator('.ProseMirror .pc-para').nth(index)).toHaveText('')
  const control = await openControl(page, { ...(await pageSetting(page)), phone: true })
  const studio = pageField(page, index)
  await qualify(control, studio, async (run) => {
    await run.page.bringToFront()
    if (!run.isControl) await run.field.select(0)
    await body(run)
  })
}

const NAMES = Object.keys(LINES) as LineName[]

// Written with the desk's half and not yet run in a phone profile: VD-1's follow-up runs it.
test.describe.fixme('the Arabic typing qualification, on a phone', () => {
  test.beforeEach(() => test.setTimeout(300_000))

  for (const name of NAMES) {
    const line = LINES[name]

    test(`${name}: typed by the phone's keyboard, a tap into each word, and Backspace`, async ({ page, browserName }) => {
      const ways: Way[] = browserName === 'chromium' ? ['words', 'composition'] : ['words']
      await check(page, async (run) => {
        for (const way of ways) {
          await run.type(line, way)
          for (const at of wordMiddles(line)) await run.tap(at)
          await run.select(line.length)
          await run.walk('Backspace')
        }
      })
    })
  }

  test('a paste from plain text lands as its characters', async ({ page }) => {
    const text = `${LINES.tashkeel} ${LINES['Arabic, then English and digits']}`
    await check(page, async (run) => {
      await run.type(text, 'words')
      await run.select(0, text.length)
      await run.page.keyboard.press('Meta+c')
      await run.select(text.length)
      await run.type(' ', 'words')
      await run.press('Meta+v')
    })
  })
})
