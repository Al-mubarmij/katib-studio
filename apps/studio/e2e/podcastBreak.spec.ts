/**
 * THE BREAK, THE SPONSOR'S READ AND THE SOUND CUE (P-3a, ADR 0238, `patterns/a-sponsor-read.md`;
 * drawings 07 and 11): added from Insert, written on the page, each line the sponsor asked for
 * ticked as its words appear, with its marks or without; the cue over a part's words; the tease
 * across the break. English and Arabic. The phone's half is `phone-podcast-break.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { READ, withARead } from './podcastBreakSeed'
import { LANGUAGES, SHOW, showDocuments, showProject, writeShow, type ShowLanguage } from './podcastSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block' })

const row = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const part = (page: Page, at: number) => page.locator('.ProseMirror .pc-section').nth(at)
const title = (page: Page, at: number) => part(page, at).locator('.pc-heading-text')
const words = (page: Page, at: number) => part(page, at).locator('.pc-para')
const cue = (page: Page, at: number) => part(page, at).getByRole('button', { name: /^Sound cue: / })
const card = (page: Page) => page.getByRole('region', { name: 'Must say' })
const asked = (page: Page) => card(page).getByRole('textbox', { name: 'Must say' })
const lineOf = (page: Page, text: string) => card(page).getByRole('listitem').filter({ hasText: text })
const cueField = (page: Page) => page.getByRole('textbox', { name: 'Sound cue' })
const shelf = (page: Page) => page.getByRole('region', { name: 'Shelf' })

async function menu(page: Page, name: string, item: RegExp | string): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
async function openEpisode(page: Page, language: ShowLanguage, episode: 'interview' | 'solo' = 'interview') {
  const name = SHOW[language][episode]
  if (!(await page.getByRole('treeitem').first().isVisible())) await page.getByText(SHOW[language].show, { exact: true }).first().click()
  await expect(page.getByRole('treeitem').first()).toBeVisible()
  if (!(await row(page, name).isVisible())) await row(page, 'Episodes').locator('.pt-twisty-hit').click()
  await row(page, name).click()
  await expect(title(page, 0)).toHaveText(SHOW[language].parts[0])
  await page.waitForTimeout(200)
}
/** A line's tick, by its name. */
const says = async (page: Page, line: string, said: boolean) =>
  expect(lineOf(page, line).getByRole('img', { name: said ? 'In the read' : 'Not in the read', exact: true })).toBeVisible()
/** More words after a part's last ones, from a press beside them. */
async function writeAtEnd(page: Page, words: Locator, text: string): Promise<void> {
  const box = (await words.last().boundingBox())!
  const rtl = await words.last().evaluate((line) => getComputedStyle(line).direction === 'rtl')
  await words.last().click({ position: { x: rtl ? 4 : box.width - 4, y: box.height - 6 } })
  await page.waitForTimeout(150)
  await page.keyboard.type(text)
}

for (const language of LANGUAGES) {
  const w = SHOW[language]
  const r = READ[language]

  test(`${language}: a break and a sponsor's read are added, written, and ticked against what the sponsor asked`, async ({ page }) => {
    await writeShow(page, language)
    await openEpisode(page, language)
    // A break where the talk turns, named and given the ads' length.
    await title(page, 1).click()
    await menu(page, 'Insert', `Add break after "${w.parts[1]}"`)
    await expect(page.locator('.ProseMirror .pc-section')).toHaveCount(6)
    await page.waitForTimeout(200)
    await page.keyboard.type(r.tease)
    await expect(title(page, 2)).toHaveText(r.tease)
    await expect(part(page, 2).locator('.pc-marker')).toHaveText(language === 'ar' ? 'فاصل' : 'Break')
    const ads = page.getByRole('textbox', { name: 'Ads', exact: true })
    await expect(page.getByRole('textbox', { name: 'Length', exact: true })).toHaveCount(0)
    await ads.fill('1:30')
    await ads.press('Enter')
    await expect(part(page, 2).locator('.pc-heading-note')).toHaveText('Word for word · 1:30')
    await expect(card(page)).toHaveCount(0)

    // The read, named for its sponsor: both stand under Add section.
    await title(page, 2).click()
    await page.getByRole('menuitem', { name: 'Insert', exact: true }).click()
    const adds = (await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem').allTextContents()).slice(0, 4)
    for (const [at, starts] of ['Add section', 'Add break', 'Add sponsor read', 'Remove'].entries()) expect(adds[at]).toContain(starts)
    await page.getByRole('menuitem', { name: /^Add sponsor read after "/ }).click()
    await expect(page.locator('.ProseMirror .pc-section')).toHaveCount(7)
    await page.waitForTimeout(200)
    await page.keyboard.type(r.title)
    await expect(title(page, 3)).toHaveText(r.title)
    await expect(part(page, 3).locator('.pc-heading-note')).toContainText('Word for word')

    // What the sponsor sent, pasted in: one to a line. Its title is not the read.
    await expect(asked(page)).toHaveAttribute('placeholder', 'One to a line')
    await shot(page, `${language}-nothing-asked-yet`)
    await asked(page).fill(r.must.join('\n'))
    await words(page, 3).first().click()
    await expect(asked(page)).toHaveCount(0)
    for (const line of r.must) await says(page, line, false)

    // Each is ticked as its words are written, and not before the last of them is.
    const [first, second] = r.body.split('\n\n') as [string, string]
    await page.waitForTimeout(150)
    await page.keyboard.type(first.slice(0, -3))
    await says(page, r.must[0], false)
    await page.keyboard.type(first.slice(-3))
    await says(page, r.must[0], true)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(80)
    await page.keyboard.type(second)
    await says(page, r.must[1], true)
    await says(page, r.must[2], true)
    await says(page, r.must[3], false)
    await page.waitForTimeout(80)
    await page.keyboard.type(` ${r.missing}`)
    await says(page, r.must[3], true)
    // And unticked when they go.
    for (let at = 0; at < 6; at++) await page.keyboard.press('Backspace')
    await says(page, r.must[3], false)
    await shot(page, `${language}-the-read`)

    // Review writing has the one that is missing, and a press on it goes to the read.
    await title(page, 0).click()
    await menu(page, 'View', /^Review writing/)
    const finding = shelf(page).locator('.ed-findings-item').filter({ hasText: r.must[3] })
    await expect(finding).toHaveCount(1)
    await expect(shelf(page).locator('.ed-findings-item').filter({ hasText: r.must[0] }).filter({ hasText: 'must-say' })).toHaveCount(0)
    await shot(page, `${language}-review-writing`)
    await finding.locator('.ed-findings-row').click()
    await expect(card(page)).toBeVisible()
    await says(page, r.must[3], false)

    // Edit, by the keyboard and back, and one Undo for the change.
    await card(page).getByRole('button', { name: 'Edit', exact: true }).press('Enter')
    await expect(asked(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await page.keyboard.type('and one more')
    await page.keyboard.press('Escape')
    await expect(card(page).getByRole('button', { name: 'Edit', exact: true })).toBeFocused()
    await says(page, 'and one more', false)
    await menu(page, 'Edit', /^Undo/)
    await expect(lineOf(page, 'and one more')).toHaveCount(0)
    await says(page, r.must[3], false)
  })

  test(`${language}: a sound cue is typed on a part, stands over its words, and stays with it`, async ({ page }) => {
    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).showSaveFilePicker
      delete (window as unknown as Record<string, unknown>).showOpenFilePicker
    })
    await writeShow(page, language, withARead(language))
    await openEpisode(page, language)
    await expect(cue(page, 0)).toHaveText(r.cue)
    await expect(page.locator('.bk-cue')).toHaveCount(1)
    // Between the title and the words, on the side its own words start.
    const [heading, line, body] = await Promise.all([title(page, 0), cue(page, 0), words(page, 0).first()].map(async (at) => (await at.boundingBox())!))
    expect(line!.y).toBeGreaterThanOrEqual(heading!.y + heading!.height - 1)
    expect(line!.y + line!.height).toBeLessThanOrEqual(body!.y + 1)
    expect(language === 'ar' ? Math.abs(line!.x + line!.width - body!.x - body!.width) : Math.abs(line!.x - body!.x)).toBeLessThan(2)
    await shot(page, `${language}-a-cue`)

    // A press on it goes to where it is typed, and the page follows each letter.
    await cue(page, 0).click()
    await expect(cueField(page)).toBeFocused()
    await expect(cueField(page)).toHaveValue(r.cue)
    await page.keyboard.press(process.platform === 'darwin' ? 'Meta+ArrowDown' : 'End')
    await page.keyboard.type(' x y')
    await expect(cue(page, 0)).toHaveText(`${r.cue} x y`)
    await menu(page, 'Edit', /^Undo/)
    await expect(cue(page, 0)).toHaveText(r.cue)

    // The keys go past it, and past the words after the title, as though neither were there.
    const own = SHOW[language].words[0]
    await title(page, 0).click()
    await page.waitForTimeout(150)
    await page.keyboard.press('ArrowDown')
    await page.waitForTimeout(60)
    await page.keyboard.type('Z')
    await expect(words(page, 0).first()).toHaveText(`Z${own}`)
    await page.waitForTimeout(60)
    await page.keyboard.press('Backspace')
    await page.waitForTimeout(60)
    await page.keyboard.press('ArrowUp')
    await page.waitForTimeout(60)
    await page.keyboard.type('Z')
    await expect(title(page, 0)).toHaveText(`Z${w.parts[0]}`)
    await expect(words(page, 0).first()).toHaveText(own)
    await expect(cue(page, 0)).toHaveText(r.cue)
    await page.keyboard.press('Backspace')

    // Emptied, it is gone from the page.
    await title(page, 1).click()
    // Empty only once the Inspector is on this part: the first one's holds a cue.
    await expect(cueField(page)).toHaveValue('')
    await expect(cueField(page)).toHaveAttribute('placeholder', 'None')
    await cueField(page).fill('Sting')
    await expect(cue(page, 1)).toHaveText('Sting')
    // In either language it stands on the side the title starts.
    const [sting, below] = [(await cue(page, 1).boundingBox())!, (await words(page, 1).first().boundingBox())!]
    expect(language === 'ar' ? Math.abs(sting.x + sting.width - below.x - below.width) : Math.abs(sting.x - below.x)).toBeLessThan(2)
    await cueField(page).fill('')
    await expect(cue(page, 1)).toHaveCount(0)

    // Cut and restored, the read keeps what it must say; a project file keeps both.
    await part(page, 3).locator('.pc-heading-line').hover()
    await page.getByRole('button', { name: `Remove ${r.title}` }).click()
    await row(page, 'Cuts').click()
    await page.locator('.ed-cuts-item').filter({ hasText: r.title }).getByRole('button', { name: 'Restore', exact: true }).click()
    await title(page, 3).click()
    await says(page, r.must[0], true)
    await says(page, r.must[3], false)
    await page.keyboard.press('ControlOrMeta+s')
    await expect(page.locator('.ed-statusbar')).toContainText('Saved')
    const download = page.waitForEvent('download')
    await menu(page, 'File', /Download a copy/)
    const saved = await (await download).path()
    await openLibrary(page)
    await page.getByRole('button', { name: /Add a Project Copy/ }).click()
    await page.locator('input[type="file"][accept=".ktb"]').setInputFiles(saved)
    await expect(page.getByText(w.show, { exact: true })).toHaveCount(2)
    await openEpisode(page, language)
    await expect(cue(page, 0)).toHaveText(r.cue)
    await title(page, 3).click()
    await says(page, r.must[0], true)
    await says(page, r.must[3], false)
  })

  test(`${language}: a tease before the break is paid after it, or in another episode`, async ({ page }) => {
    await writeShow(page, language, withARead(language))
    await openEpisode(page, language)
    await words(page, 2).first().click()
    await menu(page, 'Markers', /^Mark .*setup$/)
    await expect(part(page, 2).locator('.pc-promise')).toHaveText('Setup')
    await words(page, 4).first().click()
    await menu(page, 'Markers', /^Mark as the payoff/)
    await expect(part(page, 4).locator('.pc-promise')).toHaveText('Payoff')
    await shot(page, `${language}-a-tease`)
    // A second one, left open here and paid in the next episode.
    await words(page, 1).first().click()
    await menu(page, 'Markers', /^Mark .*setup$/)
    await page.keyboard.press('ControlOrMeta+s')
    await expect(page.locator('.ed-statusbar')).toContainText('Saved')
    await openEpisode(page, language, 'solo')
    await title(page, 0).click()
    await menu(page, 'Markers', /^Mark as the payoff/)
    const promises = page.locator('.ed-insp-card').filter({ has: page.getByRole('heading', { name: 'Promises', exact: true }) })
    await expect(promises).toContainText('Kept here')
    await expect(promises).toContainText(`Set up in ${SHOW[language].interview}, paid off in ${SHOW[language].parts[0]}`)
  })

  test(`${language}: in a shared show the ticks and the cue reach everyone, and a viewer reads them`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [ana, basma] = [server.person('ana'), server.person('basma')]
    const id = await server.createProject(ana, buildProjectSeed({ project: showProject(language), documents: withARead(language)(showDocuments(language)), takes: {}, cuts: {}, savedLines: [] }, manuscript))
    await server.share(id, ana, basma, 'viewer')
    const open = async (person: typeof ana) => {
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      server.signIn(context, person)
      await server.attach(context)
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await expect(page.getByRole('treeitem').first()).toBeVisible({ timeout: 30_000 })
      await openEpisode(page, language)
      await title(page, 3).click()
      await says(page, r.must[3], false)
      return page
    }
    const [writer, reader] = [await open(ana), await open(basma)]
    await writeAtEnd(writer, words(writer, 3), ` ${r.missing}`)
    // Followed there by the writer's own caret, with her name.
    await expect(words(reader, 3).last()).toContainText(`${r.body.split('\n\n')[1]} ${r.missing}`)
    await says(writer, r.must[3], true)
    await says(reader, r.must[3], true)
    await title(writer, 1).click()
    await expect(card(writer)).toHaveCount(0)
    await cueField(writer).fill('Sting')
    await expect(cue(reader, 1)).toHaveText('Sting')

    await expect(card(reader).getByRole('button', { name: 'Edit', exact: true })).toHaveAttribute('aria-disabled', 'true')
    await card(reader).getByRole('button', { name: 'Edit', exact: true }).click({ force: true })
    await expect(asked(reader)).toHaveCount(0)
    await cue(reader, 0).click()
    await expect(cueField(reader)).toBeFocused()
    await expect(cueField(reader)).toHaveAttribute('aria-disabled', 'true')
    await reader.keyboard.type('no')
    await expect(cueField(reader)).toHaveValue(r.cue)
    await reader.getByRole('menuitem', { name: 'Insert', exact: true }).click()
    await expect(reader.getByRole('menuitem', { name: /^Add break after/ })).toHaveAttribute('aria-disabled', 'true')
    await shot(reader, `${language}-a-viewer`)
    await writer.context().close()
    await reader.context().close()
  })
}

test('the show’s pages have none of it, and nobody says what the guest is told', async ({ page }) => {
  await writeShow(page, 'en')
  await openEpisode(page, 'en')
  await title(page, 1).click()
  await expect(cueField(page)).toBeVisible()
  await row(page, 'Episode template').click()
  await title(page, 0).click()
  await expect(cueField(page)).toBeVisible()
  await title(page, 3).click()
  await expect(cueField(page)).toHaveCount(0)
  await row(page, 'Ideas').click()
  await title(page, 0).click()
  await expect(cueField(page)).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'Insert', exact: true }).click()
  await expect(page.getByRole('menuitem', { name: /^Add section/ })).toBeVisible()
  await expect(page.getByRole('menuitem', { name: /^Add (break|sponsor)/ })).toHaveCount(0)
})
