/**
 * THE BREAK, THE SPONSOR'S READ AND THE SOUND CUE, ON A PHONE (P-3a, ADR 0238): the cue over a
 * part's words and on its own page of Properties, what a read must say with its ticks, and the
 * Insert sheet's rows. The desk's half is `podcastBreak.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore, writing } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, PHONE_SIZES } from './phoneHelpers'
import { READ, withARead } from './podcastBreakSeed'
import { LANGUAGES, SHOW, writeShow } from './podcastSeed'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const part = (page: Page, at: number) => writing(page).locator('.pc-section').nth(at)
const cue = (page: Page, at: number) => part(page, at).getByRole('button', { name: /^Sound cue: / })
const sheet = (page: Page) => page.locator('.phone-properties')
const line = (page: Page, text: string) => sheet(page).locator('.phone-item', { hasText: text })
const says = (page: Page, text: string, said: boolean) => expect(line(page, text)).toHaveText(`${text} ${said ? 'In the read' : 'Not in the read'}`)
/** The caret in a part, from a tap on its first word. */
async function tapIn(page: Page, at: number, language: 'en' | 'ar'): Promise<void> {
  const words = part(page, at).locator('.pc-para').first()
  await words.scrollIntoViewIfNeeded()
  await words.tap({ position: { x: language === 'ar' ? (await words.boundingBox())!.width - 12 : 12, y: 12 } })
  await page.waitForTimeout(250)
}
/** Properties, on a part. */
async function propertiesOf(page: Page, at: number, language: 'en' | 'ar'): Promise<void> {
  await tapIn(page, at, language)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = SHOW[language]
      const r = READ[language]
      test(`${language}: a cue over the words, and what a read must say`, async ({ page }) => {
        await writeShow(page, language, withARead(language))
        await page.getByText(w.show, { exact: true }).first().tap()
        await page.locator('.phone-project-screen .phone-item', { hasText: w.interview }).first().tap()

        // The cue, and a tap on it to the page it is typed on.
        await expect(cue(page, 0)).toHaveText(r.cue)
        await expectNoSidewaysScroll(page, 'an episode with a cue')
        await shot(page, `${language}-${size.width}-a-cue`)
        await cue(page, 0).tap()
        const field = sheet(page).getByRole('textbox', { name: 'Sound cue' })
        await expect(field).toHaveValue(r.cue)
        await field.fill('Theme')
        await expect(cue(page, 0)).toHaveText('Theme')
        const [own, body] = [(await cue(page, 0).boundingBox())!, (await part(page, 0).locator('.pc-para').first().boundingBox())!]
        expect(language === 'ar' ? Math.abs(own.x + own.width - body.x - body.width) : Math.abs(own.x - body.x)).toBeLessThan(2)
        await field.press('Enter')
        await expect(field).toHaveCount(0)
        await expect(line(page, 'Sound cue')).toContainText('Theme')
        await expectInsideWindow(page)
        await shot(page, `${language}-${size.width}-the-cues-row`)
        await page.goBack()
        await expect(sheet(page)).toHaveCount(0)

        // The read: its lines, ticked by its words, and Edit in the same place.
        await propertiesOf(page, 3, language)
        for (const [at, text] of r.must.entries()) await says(page, text, at < 3)
        await line(page, 'Edit').scrollIntoViewIfNeeded()
        await shot(page, `${language}-${size.width}-must-say`)
        // One column of ticks, on the side the writing starts, with the Latin line's among them.
        const ticks = await sheet(page).locator('.bk-must__row .phone-item__glyph').evaluateAll((all) => all.map((tick) => tick.getBoundingClientRect().x))
        expect(new Set(ticks.map(Math.round)).size).toBe(1)
        expect(ticks[0]! > size.width / 2).toBe(language === 'ar')
        await line(page, 'Edit').getByRole('button').tap()
        const asked = sheet(page).getByRole('textbox', { name: 'Must say' })
        await expect(asked).toBeFocused()
        const long = Array(12).fill(r.must[3]).join(' ')
        await asked.fill([...r.must.slice(0, 2), long].join('\n'))
        await asked.blur()
        await expect(asked).toHaveCount(0)
        // A line of any length is read to its end.
        await says(page, long, false)
        expect(await line(page, long).locator('.phone-item__line1').evaluate((text) => text.scrollHeight - text.clientHeight)).toBeLessThanOrEqual(3)
        await says(page, r.must[1], true)
        await expect(sheet(page).getByRole('textbox', { name: 'Ads' })).toHaveCount(0)
        await page.goBack()
        await propertiesOf(page, 2, language)
        await expect(sheet(page).getByRole('textbox', { name: 'Ads' })).toHaveValue('1:30')
        await page.goBack()

        // Insert, over the keyboard.
        await tapIn(page, 1, language)
        await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
        const add = page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: /^Add sponsor read after "/ })
        await add.scrollIntoViewIfNeeded()
        await shot(page, `${language}-${size.width}-insert`)
        await add.tap()
        await expect(writing(page).locator('.pc-section')).toHaveCount(7)
        await page.waitForTimeout(250)
        await page.keyboard.type(r.title)
        await expect(part(page, 2).locator('.pc-heading-text')).toHaveText(r.title)
        // An Arabic project's page leaves out a role with no Arabic word; Properties names it.
        if (language === 'en') await expect(part(page, 2).locator('.ed-section-line')).toContainText('Sponsor read')
      })
    }
  })
