/**
 * THE HOOK IN PACKAGING, AND THE A/B TEST, ON A PHONE (VD-12, ADR 0257; ADR 0247). The record is
 * `reference/patterns/a-set-of-candidates-to-test.md`; the desk's checks are
 * `packagingHook.spec.ts`; the project is `packagingHookSeed.ts`'s.
 *
 *  · the Packaging screen lists every take of the hook with its time, the one in the script
 *    ticked; a tap puts another in the script, and the last row goes to the section;
 *  · an Arabic hook says whose pace it is timed at, with the way to the writer's own;
 *  · A/B test is a switch on a candidate's own screen, dimmed with its reason once three are in;
 *    the list says which are; a viewer's marks are greyed.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed, MAY_NOT } from './greyed'
import { writing } from './phoneDocument'
import { PHONE_SIZES, bar, docked, expectNoSidewaysScroll, expectRows, openInstrument, openProjectByTouch, toProjectScreen } from './phoneHelpers'
import { HOOK, REFUSED, TIMES, hookPackaging, hookParts, setPace, writeHookProject, type HookLanguage, type HookOptions } from './packagingHookSeed'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { reloadInLibrary } from './library'

const SHOTS = process.env.VD12_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const group = (page: Page, heading: string): Locator => page.locator('.phone-instrument .phone-group').filter({ has: page.getByRole('heading', { name: heading, exact: true }) })
const takes = (page: Page) => group(page, 'Hook').locator('.pk-candidate')
const isLive = (row: Locator) => row.locator('.phone-item__check:not(.is-off)')
const switchOf = (page: Page) => page.locator('.phone-instrument').getByRole('switch', { name: /^A\/B test/ })
const back = (page: Page) => bar(page).getByRole('button', { name: 'Back to Packaging' }).tap()

async function start(page: Page, language: HookLanguage, options?: HookOptions, pace?: number): Promise<void> {
  await writeHookProject(page, language, options)
  if (pace) {
    await setPace(page, pace)
    await reloadInLibrary(page)
  }
  await openProjectByTouch(page, HOOK[language].project)
  await expect(writing(page)).toContainText(HOOK[language].takes[0])
  await toProjectScreen(page)
  await openInstrument(page, 'Packaging')
}
const candidate = async (page: Page, heading: string, number: number): Promise<void> => {
  await group(page, heading).locator('.pk-candidate').nth(number - 1).locator('.phone-item__main').tap()
  await expect(bar(page).getByRole('heading', { level: 1, name: `${heading} ${number}` })).toBeVisible()
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = HOOK[language]

    test.describe(`the hook in Packaging at ${size.width}×${size.height}, ${language === 'en' ? 'English' : 'Arabic'}`, () => {
      test.use({ viewport: size })

      test('every take with its time; a tap puts another in the script; the last row goes to the section', async ({ page }) => {
        await start(page, language)
        await expect(takes(page)).toHaveCount(3)
        for (const [index, text] of words.takes.entries()) {
          await expect(takes(page).nth(index)).toContainText(text)
          await expect(takes(page).nth(index)).toContainText(TIMES[150][index]!)
        }
        await expect(isLive(takes(page).nth(0))).toHaveCount(1)
        await expect(isLive(takes(page).nth(1))).toHaveCount(0)
        const line = takes(page).nth(1).locator('.phone-item__line1')
        expect(await line.evaluate((element) => getComputedStyle(element).direction)).toBe(language === 'ar' ? 'rtl' : 'ltr')
        // The whole time is on the screen, on however many lines it takes.
        const time = takes(page).nth(2).locator('.phone-item__line2')
        expect(await time.evaluate((element) => element.scrollWidth <= element.clientWidth && element.scrollHeight <= element.clientHeight + 1)).toBe(true)
        await group(page, 'Hook').scrollIntoViewIfNeeded()
        await expectRows(group(page, 'Hook').locator('.phone-item'))
        await expectNoSidewaysScroll(page, 'the hook’s takes')
        await shot(page, `${language}-hook`)
        await takes(page).nth(1).locator('.phone-item__main').tap()
        await expect(isLive(takes(page).nth(1))).toHaveCount(1)
        await expect(isLive(takes(page).nth(0))).toHaveCount(0)
        await expect(takes(page)).toHaveCount(3)
        await group(page, 'Hook').getByRole('button', { name: `Go to ${words.section}` }).tap()
        await expect(page.locator('.ProseMirror .pc-para').last()).toHaveText(words.takes[1])
        await expect(page.locator('.ProseMirror .pc-para').last()).toBeInViewport()
      })

      test('A/B test on a candidate’s own screen: three of each, then dimmed with its reason, and said in the list', async ({ page }) => {
        await start(page, language)
        for (const number of [1, 2, 3]) {
          await candidate(page, 'Title', number)
          await switchOf(page).tap()
          await expect(switchOf(page)).toBeChecked()
          if (number === 2) await shot(page, `${language}-title`)
          await back(page)
          await expect(group(page, 'Title').locator('.pk-candidate').nth(number - 1)).toContainText('A/B test')
        }
        await candidate(page, 'Title', 4)
        await expect(switchOf(page)).toBeDisabled()
        await expect(page.locator('.phone-instrument').getByText(REFUSED.title)).toBeVisible()
        await expectRows(page.locator('.phone-instrument .phone-group').last().locator('.phone-item'))
        await expectNoSidewaysScroll(page, 'a title that cannot join the test')
        await shot(page, `${language}-fourth`)
        // Its neighbour is in the test, and can come out of it.
        await docked(page).getByRole('button', { name: 'Previous title' }).tap()
        await expect(switchOf(page)).toBeChecked()
        await switchOf(page).tap()
        await docked(page).getByRole('button', { name: 'Next title' }).tap()
        await expect(switchOf(page)).toBeEnabled()
        await back(page)
        await candidate(page, 'Thumbnail text', 2)
        await expect(switchOf(page)).toBeEnabled()
        await switchOf(page).tap()
        await back(page)
        await expect(group(page, 'Thumbnail text').locator('.pk-candidate').nth(1)).toContainText(/words\s·\sA\/B test/)
        await expectNoSidewaysScroll(page, 'the Packaging overview')
        await shot(page, `${language}-overview`)
      })

      test('timed at the writer’s own pace, and an Arabic hook says whose pace it is until there is one', async ({ page }) => {
        await start(page, language)
        const own = group(page, 'Hook').getByRole('button', { name: 'Set your own pace' })
        if (language === 'en') await expect(own).toHaveCount(0)
        else {
          await expect(group(page, 'Hook')).toContainText('an English pace')
          await own.scrollIntoViewIfNeeded()
          await shot(page, `${language}-pace`)
          await own.tap()
          await expect(page.getByRole('dialog').first()).toBeVisible()
        }
        await start(page, language, undefined, 120)
        for (const [index, time] of TIMES[120].entries()) await expect(takes(page).nth(index)).toContainText(time)
        await expect(own).toHaveCount(0)
      })
    })
  }
}

test.describe('the hook in Packaging, one size', () => {
  test.use({ viewport: PHONE_SIZES[0] })

  test('a Short has neither', async ({ page }) => {
    await start(page, 'en', { formatId: 'format.short-video' })
    await expect(group(page, 'Title').locator('.pk-candidate')).toHaveCount(4)
    await expect(group(page, 'Hook')).toHaveCount(0)
    await candidate(page, 'Title', 1)
    await expect(switchOf(page)).toHaveCount(0)
  })

  test('one take: its row and the way to its section', async ({ page }) => {
    await start(page, 'ar', { takes: false })
    await expect(takes(page)).toHaveCount(1)
    await expect(group(page, 'Hook').locator('.phone-item')).toHaveCount(2)
    await shot(page, 'ar-one-take')
  })

  test('in a shared project a viewer reads the marks and the takes, greyed, and a press changes nothing', async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const words = HOOK.ar
    const server = new ShareStandIn(baseURL)
    const [owner, viewer] = [server.person('maya'), server.person('omar')]
    const { takes: filed } = hookParts('ar')
    const packaging = hookPackaging('ar') as { titles: { id: string; test?: true }[] }
    packaging.titles[1]!.test = true
    const id = await server.createProject(
      owner,
      projectSeed(
        { project: words.project, document: words.project, heading: words.section, body: words.takes[0] },
        { project: 'project-vd12', document: 'doc-vd12' },
        { sections: [{ id: 's1', title: words.section, body: words.takes[0], role: 'hook' }], packaging: packaging as never },
        { anchors: filed.anchors.map((anchor) => ({ ...anchor, sectionId: 's1' })), takes: filed.takes as never },
      ),
    )
    await server.share(id, owner, viewer, 'viewer')
    const context = await browser.newContext({ viewport: PHONE_SIZES[0], ...STAND_IN_BROWSER })
    server.signIn(context, viewer)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(writing(page)).toContainText(words.takes[0])
    await toProjectScreen(page)
    await openInstrument(page, 'Packaging')
    await expect(group(page, 'Title').locator('.pk-candidate').nth(1)).toContainText('A/B test')
    await expect(takes(page)).toHaveCount(3)
    await expectGreyed(takes(page).nth(2).locator('.phone-item__main'))
    await takes(page).nth(2).locator('.phone-item__main').tap({ force: true })
    await expect(page.locator('.toast__text')).toHaveText(MAY_NOT.viewer)
    await expect(isLive(takes(page).nth(0))).toHaveCount(1)
    await expect(takes(page)).toHaveCount(3)
    await shot(page, 'ar-viewer')
    server.close()
    await context.close()
  })
})
