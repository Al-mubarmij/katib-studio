/**
 * Arabic content flowing through the LTR chrome — the studio's real bilingual state
 * (the UI mirrors with DISPLAY language, never content direction: the corpus rule).
 * The permanent RTL fixture ADR 0125's grounding asked for.
 */
import { test, expect } from '@playwright/test'
import { newProject, focusCanvas } from './helpers'

const LONG_AR = 'حلقة تجريبية طويلة العنوان جداً عن تاريخ الأندلس والحضارة الإسلامية في المغرب والمشرق'

test('a long Arabic title flows through the chrome isolated, on the correct visual end', async ({
  page,
}) => {
  await newProject(page)
  await page.goto('/')
  // Rename through the card's ⋯ menu (ADR 0138) — the card's own quiet corner control,
  // revealed on hover, opening the shared menu with the Rename… row.
  const card = page.locator('.project-card').first()
  await card.hover()
  await card.getByRole('button', { name: /^More actions for/ }).click()
  await page.getByRole('menuitem', { name: 'Rename…' }).click()
  await page.locator('.project-name-input').fill(LONG_AR)
  await page.keyboard.press('Enter')
  await expect(page.locator('.project-card .project-name')).toContainText('حلقة تجريبية')
  // Press ANYWHERE on the card to open (ADR 0138): click the CARD, not the heading —
  // the real click lands on the heading control's stretched hit area, which is
  // exactly what this proves.
  await card.click()
  await page.locator('.ProseMirror').first().waitFor()
  // The project bar renders the title through the shared <Bidi> isolate with resolved
  // RTL — which is also what puts the truncation ellipsis on the correct logical end
  // (verified visually 2026-08-26; the screenshot is in ADR 0125's record).
  const bar = await page.evaluate(() => {
    const bdi = [...document.querySelectorAll('header bdi')].find((el) =>
      el.textContent?.includes('حلقة'),
    )
    if (!bdi) return null
    const s = getComputedStyle(bdi)
    return { dir: s.direction, unicodeBidi: s.unicodeBidi }
  })
  expect(bar).not.toBeNull()
  expect(bar!.dir).toBe('rtl')
  expect(['isolate', 'isolate-override']).toContain(bar!.unicodeBidi)
})

test('Arabic typed into the canvas lands intact and renders right-to-left', async ({
  page,
  browserName,
}) => {
  // FIREFOX, KNOWN DEFECT (found by this suite, 2026-08-26; OPEN-QUESTIONS B12):
  // per-key Arabic typing scatters at WORD boundaries — after a space in an RTL run the
  // caret jumps past the next section heading, so the words land in different sections
  // with characters dropped. Isolated precisely: a plain <input> types intact, no-space
  // Arabic types intact, English-with-spaces types intact, `insertText` lands intact,
  // and Chromium/WebKit are clean — only ProseMirror + Firefox + Arabic-with-spaces
  // fails, the known ProseMirror/Firefox bidi-caret family. fixme, not skip: the day an
  // upstream fix lands, this starts passing and flags itself.
  test.fixme(
    browserName === 'firefox',
    'ProseMirror+Firefox scatters per-key Arabic at word boundaries — OPEN-QUESTIONS B12',
  )
  await newProject(page)
  await focusCanvas(page)
  await page.keyboard.type('هذه فقرة عربية كاملة تكتب من اليمين إلى اليسار.')
  const para = await page.evaluate(() => {
    const p = [...document.querySelectorAll('.ProseMirror p')].find((el) =>
      el.textContent?.includes('فقرة عربية كاملة'),
    )
    if (!p) return null
    const rect = p.getBoundingClientRect()
    const range = document.createRange()
    range.setStart(p.firstChild ?? p, 0)
    range.setEnd(p.firstChild ?? p, 1)
    const firstChar = range.getBoundingClientRect()
    return { direction: getComputedStyle(p).direction, delta: rect.right - firstChar.right }
  })
  expect(para).not.toBeNull()
  // The first typed character sits at the paragraph's RIGHT edge: the bidi engine
  // resolved the paragraph RTL and the text reads from the right.
  expect(para!.delta).toBeLessThan(30)
})
