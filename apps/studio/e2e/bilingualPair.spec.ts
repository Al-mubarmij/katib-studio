/**
 * The bilingual pair, in a real browser (ADR 0203, roadmap row M11).
 *
 * Three things nothing in jsdom can prove: that an Arabic translation and the note
 * beside it really resolve to `direction: rtl` under the LTR chrome, that the pair check
 * reaches Findings and reads across two digit families, and that the file the writer
 * hands over actually carries both languages. The last one is a real download through a
 * real download handler, which is the whole reason this lives here (ADR 0126).
 *
 * The project type is the YouTube video, not the Campaign: the Campaign declares no
 * `deliverablesProfileId` (ADR 0158 left it out on purpose until the designer's per-asset
 * notes exist), so it has no Translations grid to drive yet. The core behaviour is the
 * same either way — it is gated on the document carrying a language, never on a type.
 */
import { test, expect, type Page } from '@playwright/test'
import { newProject, focusCanvas } from './helpers'

const ENGLISH = 'Save 30% at https://katib.test/offer before 5 June.'
/** A SECOND WRITE, not a rendering: its own figure, and no link at all. */
const ARABIC = 'وفّر ٤٠٪ اليوم.'
const NOTE = 'الجمعة البيضاء وليست السوداء — الاسم الذي تستخدمه المنطقة.'

/** Leave the Deliverables view — it swaps the canvas out, so its own rail toggle is the way back. */
async function backToManuscript(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 4; attempt++) {
    if (await page.locator('.ProseMirror').first().isVisible()) return
    const rail = page.getByRole('button', { name: 'Deliverables' }).first()
    if ((await rail.getAttribute('aria-pressed')) === 'true') await rail.click()
    else await page.getByRole('button', { name: /^Back to/ }).first().click()
    await page.waitForTimeout(400)
  }
  await page.locator('.ProseMirror').first().waitFor({ state: 'visible' })
}

test('the Arabic is written beside the English, checked against it, and handed over with it', async ({
  page,
}) => {
  await newProject(page)
  await focusCanvas(page)
  await page.keyboard.type(ENGLISH)

  // ---- write the Arabic as its own piece, and say why it differs ----
  await page.getByRole('button', { name: 'Deliverables' }).first().click()
  await page.getByRole('button', { name: /^Translations/ }).first().click()
  await page.getByLabel('Add a language').selectOption({ label: 'Arabic' })

  // One box per section paragraph, named for the section it sits beside.
  const box = page.getByLabel(/^Context, paragraph 1, in this language$/)
  await box.fill(ARABIC)
  await box.blur()
  // Real layout, not an attribute: an Arabic paragraph resolves RTL inside LTR chrome.
  await expect
    .poll(() => box.evaluate((el) => getComputedStyle(el).direction))
    .toBe('rtl')

  // The note about THIS language is its own control, beside — never instead of — the
  // note about the source (ADR 0203).
  await expect(page.getByRole('button', { name: /^Add a note$/ }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Add a note on the Arabic' }).nth(1).click()
  const note = page.locator('.dl-tr-lang-note-field').first()
  await note.fill(NOTE)
  await note.blur()
  await expect(note).toHaveValue(NOTE)
  await expect.poll(() => note.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl')

  // ---- the pair check, in Findings ----
  await backToManuscript(page)
  const findings = page.getByRole('tab', { name: 'Findings' })
  if ((await findings.count()) === 0) await page.getByRole('button', { name: 'Shelf' }).first().click()
  await findings.first().click()
  // Pull-only: nothing runs until the writer asks (the Charter).
  await page.getByRole('button', { name: /^Run$/ }).first().click()

  const shelf = page.locator('.ed-shelf').first()
  await expect(shelf).toContainText('Both languages')
  // Both directions, and across two digit families: 30% folds to ٣٠٪, so ٤٠٪ is a real
  // difference and not a script difference.
  await expect(shelf).toContainText('The figure “30%” is in the script of “Context” but not in its Arabic.')
  await expect(shelf).toContainText('The figure “\u2068٤٠٪\u2069” is in the Arabic of “Context” but not in the script.')
  await expect(shelf).toContainText('The link https://katib.test/offer is in the script of “Context” but not in its Arabic.')

  // ---- both out: the file the writer actually hands over ----
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /^Export/ }).first().hover()
  const download = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: /Markdown \(\.md\)/ }).first().click()
  const stream = await (await download).createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(chunk as Buffer)
  const markdown = Buffer.concat(chunks).toString('utf8')

  expect(markdown).toContain(ENGLISH)
  expect(markdown).toContain('### Arabic')
  expect(markdown).toContain(ARABIC)
  expect(markdown).toContain(`**Note on this language:** ${NOTE}`)
  // The script's own words still come first — the Arabic is beside it, not instead of it.
  expect(markdown.indexOf(ENGLISH)).toBeLessThan(markdown.indexOf('### Arabic'))
})
