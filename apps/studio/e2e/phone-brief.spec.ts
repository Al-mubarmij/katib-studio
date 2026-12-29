/**
 * THE BRIEF ON A PHONE, MEASURED ON SCREEN (ADR 0247 P3E; the phone design's §7.13, mocks 59,
 * 60, 71a-71c; ADR 0246, the checks first). A fresh Campaign project's own Brief — the richer
 * of the two profiles, the one the mocks themselves show (`briefProfiles.ts`'s
 * `CAMPAIGN_BRIEF_PROFILE`): the objective on its own as a closed choice, a run of plain
 * fields, the two-row awareness/sophistication card, the last-result and read-back fields, the
 * read-back's own "Mark confirmed", and More's "Fill from a file…" — a real file chosen
 * through Playwright's own `filechooser` event, the route `materialFileOnTheServer.spec.ts`
 * already proves for `chooseFile.ts`. The long-video profile shares every component this
 * exercises and carries no field these checks do not already cover, so it is not screenshotted
 * again here (ADR 0046).
 *
 * GROUNDED (the owner's rule, 2026-09-28): `PhoneBrief.tsx`'s own header names the trace —
 * `onEdit`, `onImportFile` and `onConfirmReadBack` all ride the desk's existing
 * `StudioProvider.tsx` functions, funnelled through the one `commitSnapshot` every project
 * edit already takes. These checks prove the PHONE'S OWN WIRING to those three doors, not the
 * doors themselves, which `BriefView.test.tsx` and `briefImport.test.ts` already hold.
 *
 * Records: `reference/patterns/the-instruments-on-a-phone.md`, `rows-and-lists-on-a-phone.md`,
 * `controls-on-a-phone.md`, `the-overflow-menu.md`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import {
  PHONE_SIZES,
  bar,
  boxOf,
  chooseAnswer,
  expectBar,
  expectField,
  expectNoSidewaysScroll,
  moreRows,
  near,
  newProjectByTouch,
  openInstrument,
  openStudio,
  toProjectScreen,
} from './phoneHelpers'

async function openBrief(page: Page): Promise<void> {
  await openStudio(page)
  await newProjectByTouch(page, 'Campaign')
  await toProjectScreen(page)
  await openInstrument(page, 'Brief')
}

/** The overview's own cards, `.phone-group`: runs of `ChoiceRow`s, and Must say's lines between them
 *  (`groupFields`, `PhoneBrief.tsx`). A run of plain fields is a bare `.phone-fields` div instead. */
const choiceCards = (page: Page) => page.locator('.phone-instrument > .phone-group')

for (const size of PHONE_SIZES) {
  test.describe(`brief at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('the overview: the objective alone, the plain fields in order, the two-choice card, the last two fields, no "Mark confirmed" yet, More offers "Fill from a file…" (§7.13)', async ({ page }) => {
      await openBrief(page)
      await expectBar(page, 'Brief', size)
      expect(await moreRows(page)).toEqual(['Fill from a file…', 'Studio help'])

      const cards = choiceCards(page)
      await expect(cards).toHaveCount(3)

      await expect(cards.nth(0).locator('.phone-item')).toHaveCount(1)
      await expect(cards.nth(0).locator('.phone-choice__label')).toHaveText('What this copy must do')
      await expect(cards.nth(0).locator('.phone-choice__answer')).toHaveText('Not decided yet')

      await expectField(page, 'The one idea')
      await expectField(page, 'Who it’s for')
      await expectField(page, 'What they should do')
      await expectField(page, 'Tone of voice')
      // A line at a time, since pieces of some kinds owe it (ADR 0259 point 6).
      await expect(cards.nth(1).getByRole('heading')).toHaveText('Must say')
      await expect(cards.nth(1).getByRole('button', { name: 'Add a line' })).toBeVisible()
      await expectField(page, 'Must not say')

      await expect(cards.nth(2).locator('.phone-item')).toHaveCount(2)
      const secondCardLabels = cards.nth(2).locator('.phone-choice__label')
      await expect(secondCardLabels.nth(0)).toHaveText('What the reader already knows')
      await expect(secondCardLabels.nth(1)).toHaveText('How worn the claims are')
      await expect(cards.nth(2).locator('.phone-choice__answer').nth(0)).toHaveText('Not decided yet')
      await expect(cards.nth(2).locator('.phone-choice__answer').nth(1)).toHaveText('Not decided yet')

      await expectField(page, 'What happened last time')
      await expectField(page, 'The brief in your own words')
      await expect(page.getByRole('button', { name: 'Mark confirmed' })).toHaveCount(0)
      await expectNoSidewaysScroll(page, 'the Brief overview')
    })

    test('the objective pushes its own screen: three closed choices with help, chosen and shown back (§7.13)', async ({ page }) => {
      await openBrief(page)
      await choiceCards(page).nth(0).locator('.phone-item__main').tap()
      await expectBar(page, 'What this copy must do', size)
      await expect(bar(page).getByRole('button', { name: 'Back to Brief' })).toBeVisible()

      const options = page.locator('.phone-option')
      await expect(options).toHaveCount(3)
      await expect(options.nth(0).locator('.phone-item__line1')).toHaveText('Acquire new customers')
      await expect(options.nth(0).locator('.phone-option__help')).toHaveText('Reach people who do not buy from this client yet.')
      await expect(options.nth(1).locator('.phone-item__line1')).toHaveText('Upsell existing ones')
      await expect(options.nth(2).locator('.phone-item__line1')).toHaveText('Increase purchase frequency')

      await chooseAnswer(page, 'Upsell existing ones')
      await expectBar(page, 'Brief', size)
      await expect(choiceCards(page).nth(0).locator('.phone-choice__answer')).toHaveText('Upsell existing ones')
      await expectNoSidewaysScroll(page, "the objective's own screen")
    })

    test('the two-choice card: each row pushes its own answers, chosen independently (§7.13)', async ({ page }) => {
      await openBrief(page)
      const cards = choiceCards(page)

      await cards.nth(2).locator('.phone-item').nth(0).locator('.phone-item__main').tap()
      await expectBar(page, 'What the reader already knows', size)
      const awareness = page.locator('.phone-option')
      await expect(awareness).toHaveCount(5)
      await expect(awareness.nth(0).locator('.phone-item__line1')).toHaveText('Nothing at all')
      await chooseAnswer(page, 'That fixes like this exist')
      await expectBar(page, 'Brief', size)
      await expect(cards.nth(2).locator('.phone-choice__answer').nth(0)).toHaveText('That fixes like this exist')
      await expect(cards.nth(2).locator('.phone-choice__answer').nth(1)).toHaveText('Not decided yet')

      await cards.nth(2).locator('.phone-item').nth(1).locator('.phone-item__main').tap()
      await expectBar(page, 'How worn the claims are', size)
      const sophistication = page.locator('.phone-option')
      await expect(sophistication).toHaveCount(5)
      await chooseAnswer(page, 'The claim is worn out')
      await expectBar(page, 'Brief', size)
      await expect(cards.nth(2).locator('.phone-choice__answer').nth(0)).toHaveText('That fixes like this exist')
      await expect(cards.nth(2).locator('.phone-choice__answer').nth(1)).toHaveText('The claim is worn out')
      await expectNoSidewaysScroll(page, 'the two-choice card')
    })

    test('a plain field: the text typed, its help shown only while focused (mock 60, §7.13)', async ({ page }) => {
      await openBrief(page)
      const field = await expectField(page, 'The one idea')
      await field.tap()
      const help = page.getByText(
        'One sentence: the single thing this campaign promises. Advertising calls it the single-minded proposition.',
      )
      await expect(help).toBeVisible()
      await field.fill('Every plan needs one number that cannot move.')
      await expect(field).toHaveValue('Every plan needs one number that cannot move.')
      await field.evaluate((element) => element.blur())
      await expect(help).toBeHidden()
    })

    test('the read-back: "Mark confirmed" appears once written, then "Confirmed on" today, ⌘Z the only undo (§7.13)', async ({ page }) => {
      await openBrief(page)
      const field = await expectField(page, 'The brief in your own words')
      await expect(page.getByRole('button', { name: 'Mark confirmed' })).toHaveCount(0)
      await field.fill('A short restatement of the brief.')
      const mark = page.getByRole('button', { name: 'Mark confirmed' })
      await expect(mark).toBeVisible()
      await mark.tap()
      const today = await page.evaluate(() => new Date().toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' }))
      await expect(page.getByText(`Confirmed on ${today}`)).toBeVisible()
      await expect(mark).toHaveCount(0)
      await expectNoSidewaysScroll(page, 'the read-back row shown')
    })

    test('More → "Fill from a file…": a real file chosen, the outcome window, Done closes it, the fields carry what was found (§7.13)', async ({ page }) => {
      await openBrief(page)
      await bar(page).getByRole('button', { name: 'More' }).tap()
      const chooser = page.waitForEvent('filechooser')
      await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Fill from a file…' }).tap()
      await (await chooser).setFiles({
        name: 'client-brief.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from(
          'Audience: Marketing leads at mid-size agencies.\nTone of voice: Direct, confident, no jargon.\n',
        ),
      })

      const window = page.getByRole('dialog', { name: 'Fill from a file' })
      await expect(window).toBeVisible()
      await expect(window.getByText('Filled 2 fields: Audience, Tone of voice.')).toBeVisible()
      const done = window.getByRole('button', { name: 'Done' })
      await expect(done).toBeVisible()
      await done.tap()
      await expect(window).toBeHidden()

      await expect(await expectField(page, 'Who it’s for')).toHaveValue('Marketing leads at mid-size agencies.')
      await expect(await expectField(page, 'Tone of voice')).toHaveValue('Direct, confident, no jargon.')
      await expectNoSidewaysScroll(page, 'the Brief overview, filled from a file')
    })

    test('mirrored as a right-to-left interface would lay it out, the overview holds what it shows (chrome mirroring, phone-frames.spec.ts\'s own way)', async ({ page }) => {
      await openBrief(page)
      for (const direction of ['ltr', 'rtl'] as const) {
        await page.evaluate((dir) => {
          document.documentElement.dir = dir
        }, direction)
        await expectNoSidewaysScroll(page, `the Brief overview, ${direction}`)
        near((await boxOf(bar(page))).x, 0, `the bar starts at the edge, ${direction}`)
      }
      await page.evaluate(() => {
        document.documentElement.dir = 'ltr'
      })
    })

    test('a writer\'s own Arabic in a field resolves to its own direction, no sideways scroll', async ({ page }) => {
      await openBrief(page)
      const field = await expectField(page, 'The one idea')
      await field.fill('كلمة عربية قديمة عن الحملة')
      expect(await field.evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
      await expectNoSidewaysScroll(page, 'the Brief overview, Arabic typed')
    })
  })
}

/** Each screen at 390×844, beside its mock (not committed). */
test.describe('pictures at 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  const dir = 'e2e-shots/p3e'

  test('the overview, the objective\'s own screen, the two-choice card, the read-back confirmed', async ({ page }, info) => {
    mkdirSync(dir, { recursive: true })
    const shot = (name: string) => page.screenshot({ path: `${dir}/${name}-${info.project.name}.png`, fullPage: false })
    await openBrief(page)
    await shot('71a-campaign-brief')
    await choiceCards(page).nth(0).locator('.phone-item__main').tap()
    await shot('71c-campaign-brief-answers')
    await bar(page).getByRole('button', { name: 'Back to Brief' }).tap()
    await shot('71b-campaign-brief-choices')
    const field = await expectField(page, 'The brief in your own words')
    await field.fill('A short restatement of the brief.')
    await page.getByRole('button', { name: 'Mark confirmed' }).tap()
    await shot('59-brief-read-back-confirmed')
  })
})
