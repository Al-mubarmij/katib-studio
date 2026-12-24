/**
 * HOW DIGITS AND DATES GO OUT, ON A PHONE (VD-19, ADR 0257; ADR 0247). The record is
 * `reference/patterns/how-numbers-and-dates-go-out.md`; the desk's checks are
 * `shownNumerals.spec.ts`; the project is `shownNumeralsSeed.ts`'s.
 *
 *  · Hand off has Numerals and Dates, each a row that opens its answers; the answer is on the row;
 *  · the prompter and Captions have the choice, and the page does not change;
 *  · a viewer's rows are greyed and say why on a press.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore, writing } from './phoneDocument'
import { PHONE_SIZES, bar, currentDocumentRow, expectBar, expectNoSidewaysScroll, expectRows, openProjectByTouch } from './phoneHelpers'
import { bodyOf, documentOf, LANGUAGES, OPENING, PROJECTS, SHOWN, stored, writeProject } from './shownNumeralsSeed'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const SHOTS = process.env.VD19_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}
const row = (page: Page, name: string) => page.locator('.phone-instrument .phone-item').filter({ hasText: name }).first()
async function handOff(page: Page): Promise<void> {
  if (await writing(page).isVisible()) await page.getByRole('button', { name: /^Back to/ }).first().tap()
  await page.getByRole('button', { name: 'Hand off', exact: true }).tap()
  await expect(bar(page).getByRole('heading', { level: 1, name: 'Hand off' })).toBeVisible()
}

for (const size of PHONE_SIZES)
  for (const language of LANGUAGES)
    test.describe(`how digits and dates go out at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      test.use({ viewport: size, serviceWorkers: 'block' })

      test('each is a row that opens its answers, and the prompter has the choice', async ({ page }) => {
        await writeProject(page, language)
        await openProjectByTouch(page, PROJECTS[language].project)
        await expect(writing(page)).toContainText(OPENING)
        const before = await stored(page, 'documents', 'numerals-doc')
        await handOff(page)
        await expect(row(page, 'Numerals')).toContainText('As typed')
        await expect(row(page, 'Dates')).toContainText('Gregorian')
        await row(page, 'Numerals').locator('.phone-item__main').tap()
        await expectBar(page, 'Numerals', size)
        await expect(page.getByRole('radio')).toHaveCount(5)
        await expect(page.getByRole('radio', { name: 'As typed' })).toBeChecked()
        await expectRows(page.locator('.phone-options .phone-item'))
        await shot(page, `${language}-numerals`)
        await page.locator('.phone-option').filter({ hasText: 'By the words around' }).tap()
        await expect(row(page, 'Numerals')).toContainText('By the words around')
        await row(page, 'Dates').locator('.phone-item__main').tap()
        await page.locator('.phone-option').filter({ hasText: 'Gregorian and Hijri' }).tap()
        await expect(row(page, 'Dates')).toContainText('Gregorian and Hijri')
        await expectNoSidewaysScroll(page, 'Hand off')
        await shot(page, `${language}-hand-off`)
        expect(await stored(page, 'documents', 'numerals-doc')).toBe(before)

        await page.getByRole('button', { name: /^Back to/ }).first().tap()
        await currentDocumentRow(page).tap()
        await expect(writing(page)).toContainText(OPENING)
        const more = await openDocumentMore(page)
        if ((await more.getByRole('menuitemcheckbox', { name: 'Teleprompter', exact: true }).count()) === 0) await more.getByRole('menuitem', { name: 'View options', exact: true }).tap()
        await page.getByRole('menuitemcheckbox', { name: 'Teleprompter', exact: true }).tap()
        const full = page.getByRole('dialog', { name: 'Teleprompter', exact: true })
        await expect(full).toContainText(SHOWN.context.ar)
        await expect(full).toContainText(SHOWN.context.en)
        await shot(page, `${language}-prompter`)
      })
    })

test('a viewer’s rows are greyed and say why on a press', async ({ browser, baseURL }) => {
  const size = PHONE_SIZES[0]
  const words = PROJECTS.ar
  const server = new ShareStandIn(baseURL)
  const [owner, viewer] = [server.person('maya'), server.person('omar')]
  const id = await server.createProject(owner, projectSeed({ project: words.project, document: words.project, heading: words.section, body: bodyOf('ar') }, { project: 'project-vd19p', document: 'doc-vd19p' }, documentOf('ar') as never))
  await server.share(id, owner, viewer, 'viewer')
  const context = await browser.newContext({ ...test.info().project.use, viewport: size, ...STAND_IN_BROWSER })
  server.signIn(context, viewer)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  await expect(currentDocumentRow(page)).toBeVisible()
  await handOff(page)
  const why = 'You can view this project but not change it.'
  const said = page.locator('.toast__text')
  for (const name of ['Numerals', 'Dates']) {
    const control = row(page, name).getByRole('button')
    await expect(control).toHaveAttribute('aria-disabled', 'true')
    await expect(control).toHaveAccessibleDescription(why)
    // The last press's words have gone, so what is read below is this press's.
    await expect(said).toHaveCount(0, { timeout: 20_000 })
    // Playwright waits for a dimmed control to come alive; a finger does not.
    await control.tap({ force: true })
    await expect(said).toHaveText(why)
    if (name === 'Numerals') await shot(page, 'viewer')
    await expect(bar(page).getByRole('heading', { level: 1, name: 'Hand off' })).toBeVisible()
  }
  server.close()
  await context.close()
})
