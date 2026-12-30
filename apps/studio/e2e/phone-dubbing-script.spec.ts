/**
 * THE DUBBING SCRIPT ON A PHONE (VD-14, ADR 0257; ADR 0247). The record is
 * `reference/patterns/a-dubbing-script.md`; the desk's checks are `dubbingScript.spec.ts`; the project
 * is `dubbingSeed.ts`'s.
 *
 *  · the events are a list by section, each with its number, its estimated times and its speaker, under
 *    the counts; the deliverables' list has the number of them;
 *  · a row opens the event, whole: who, when, the words in both languages, and what is missing; Previous
 *    and Next go through them; its section goes to the page;
 *  · the files are in More; a viewer takes them.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { DUBBED, csvRows, saidIn, sharedDubbedParts, writeDubbedProject, type DubbingLanguage } from './dubbingSeed'
import { writing } from './phoneDocument'
import { PHONE_SIZES, bar, chooseAnswer, expectDocked, expectNoSidewaysScroll, expectRows, openInstrument, openProjectByTouch, runMore, toProjectScreen } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const SHOTS = process.env.VD14_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const screen = (page: Page) => page.locator('.phone-instrument')
const heading = (page: Page, name: string) => expect(bar(page).getByRole('heading', { level: 1, name, exact: true })).toBeVisible()
const listed = (page: Page) => screen(page).locator('.phone-instrument__group .phone-item')
const back = (page: Page, to: string) => bar(page).getByRole('button', { name: `Back to ${to}` }).tap()
const row = (page: Page, name: string) => screen(page).locator('.phone-item').filter({ has: page.locator('.phone-item__line1', { hasText: name }) })
const text = (page: Page) => screen(page).locator('.phone-tr__source')
/** Where the words themselves are: their box is as wide as the row lets it be. */
const inkOf = (line: Locator) =>
  line.evaluate((element) => {
    const words = document.createRange()
    words.selectNodeContents(element)
    return words.getBoundingClientRect()
  })

async function dubbing(page: Page): Promise<void> {
  await openInstrument(page, 'Deliverables')
  const entry = screen(page).locator('.phone-item').filter({ hasText: 'Dubbing script' }).first()
  await expect(entry).toContainText(/\d events/)
  await entry.locator('.phone-item__main').tap()
  await heading(page, 'Dubbing script')
}
async function start(page: Page, language: DubbingLanguage): Promise<void> {
  await writeDubbedProject(page, language)
  await openProjectByTouch(page, DUBBED[language].project)
  await expect(writing(page)).toContainText(DUBBED[language].paragraphs[1])
  await toProjectScreen(page)
  await dubbing(page)
}
async function saved(page: Page, name: string, path: string): Promise<string> {
  const download = page.waitForEvent('download')
  await runMore(page, name)
  await (await download).saveAs(path)
  return path
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = DUBBED[language]
    const { says } = words
    const said = saidIn(language)

    test.describe(`the dubbing script at ${size.width}×${size.height}, ${language === 'en' ? 'English into Arabic' : 'Arabic into English'}`, () => {
      test.use({ viewport: size })

      test('the list, then an event with Previous and Next', async ({ page }) => {
        await start(page, language)
        await expect(screen(page)).toContainText('Estimated times')
        // Every count is on the screen, on as many lines as it takes.
        const about = screen(page).locator('p').filter({ hasText: 'Events: 6' })
        for (const count of ['Without a speaker: 2', 'With more than one speaker: 1', `Without ${words.into.language}: 2`, 'Whole sections, where the paragraphs do not line up: 1']) {
          const box = (await about.locator('bdi', { hasText: count }).boundingBox())!
          expect([box.x >= 0, box.x + box.width <= size.width], count).toEqual([true, true])
        }
        await expect(listed(page)).toHaveCount(6)
        await expect(listed(page).first()).toContainText(words.paragraphs[0])
        await expect(listed(page).first()).toContainText(/1.*~00:00 – ~00:0\d.*/)
        await expect(listed(page).nth(1)).toContainText(words.people[1])
        await expectRows(listed(page))
        await expectNoSidewaysScroll(page, 'the events')
        await shot(page, `${language}-list`)

        await listed(page).nth(1).locator('.phone-item__main').tap()
        await heading(page, 'Event 2')
        await expect(row(page, says.heads[3])).toContainText(words.people[1])
        await expect(row(page, says.heads[1])).toContainText('~')
        // A label stands at the screen's own side, and its value across from it.
        for (const head of [says.heads[1], says.heads[2], says.heads[3]]) {
          const [label, value] = [await inkOf(row(page, head).locator('.phone-item__line1')), (await row(page, head).locator('.phone-item__value').boundingBox())!]
          expect(label.x, head).toBeLessThan(40)
          expect(size.width - value.x - value.width, head).toBeLessThan(40)
        }
        await expect(text(page)).toHaveText([said[1]!.original, said[1]!.words])
        await expectDocked(page, 'Previous event', 'Next event', size)
        await expectNoSidewaysScroll(page, 'an event')
        await shot(page, `${language}-event`)
        // A line in the other language starts from its own side.
        const sides = await text(page).evaluateAll((lines) =>
          lines.map((line) => {
            // The letters' own boxes: a line of its own inside is as wide as the text it is in.
            const range = document.createRange()
            range.selectNodeContents(document.createTreeWalker(line, NodeFilter.SHOW_TEXT).nextNode()!)
            const [ink, box] = [range.getBoundingClientRect(), line.getBoundingClientRect()]
            return ink.left - box.left < box.right - ink.right ? 'left' : 'right'
          }),
        )
        expect(sides).toEqual(language === 'en' ? ['left', 'right'] : ['right', 'left'])

        const next = page.getByRole('button', { name: 'Next event' })
        await next.tap()
        await heading(page, 'Event 3')
        await expect(row(page, says.heads[3])).toContainText('—')
        await expect(text(page).nth(1)).toHaveText(words.attested.line)
        await next.tap()
        await expect(text(page).nth(1)).toHaveText('—')
        await expect(text(page).last()).toContainText(says.none)
        await shot(page, `${language}-event-draft`)
        await next.tap()
        await next.tap()
        await heading(page, 'Event 6')
        await expect(next).toBeDisabled()
        await expect(text(page).first()).toContainText(words.after[1])
        await expect(text(page).last()).toContainText(says.several)
        await page.getByRole('button', { name: 'Previous event' }).tap()
        await heading(page, 'Event 5')
        await back(page, 'Dubbing script')
        await expect(listed(page)).toHaveCount(6)
      })
    })
  }
}

test.describe('the dubbing script on a phone, its language, its section and its files', () => {
  test.use({ viewport: PHONE_SIZES[0] })

  test('another language, an event’s section on the page, and the three files', async ({ page }, info) => {
    await start(page, 'ar')
    await screen(page).locator('.phone-item').filter({ hasText: 'Language' }).locator('.phone-item__main').tap()
    await heading(page, 'Language')
    await chooseAnswer(page, 'French')
    await heading(page, 'Dubbing script')
    expect(readFileSync(await saved(page, 'Download DAPT', info.outputPath('french.ttml')), 'utf8')).toContain('Personne n’a prévenu la ville.')
    const [heads, ...rows] = csvRows(readFileSync(await saved(page, 'Download CSV', info.outputPath('all.csv')), 'utf8'))
    // An Arabic file names its languages in Arabic (ADR 0243 point 7).
    expect(heads).toContain('الإنجليزية')
    expect(rows.map((cells) => cells[6])).toEqual(saidIn('ar').map((event) => event.words))
    expect(readFileSync(await saved(page, 'Download Word', info.outputPath('all.docx'))).length).toBeGreaterThan(1000)
    await listed(page).first().locator('.phone-item__main').tap()
    await expect(text(page).nth(1)).toHaveText('Personne n’a prévenu la ville.')
    await screen(page).locator('.phone-item').filter({ hasText: DUBBED.ar.sections[0] }).locator('.phone-item__main').tap()
    await expect(writing(page)).toBeVisible()
    await expect(writing(page)).toContainText(DUBBED.ar.paragraphs[1])
  })

  test('in a shared project a viewer reads it and takes a file', async ({ browser, baseURL }, info) => {
    test.setTimeout(120_000)
    const words = DUBBED.ar
    const server = new ShareStandIn(baseURL)
    const [owner, viewer] = [server.person('maya'), server.person('omar')]
    const id = await server.createProject(
      owner,
      projectSeed(
        { project: words.project, document: words.project, heading: words.sections[0], body: words.paragraphs.join('\n\n') },
        { project: 'project-vd14', document: 'doc-vd14' },
        sharedDubbedParts('ar'),
      ),
    )
    await server.share(id, owner, viewer, 'viewer')
    const context = await browser.newContext({ viewport: PHONE_SIZES[0], ...STAND_IN_BROWSER })
    server.signIn(context, viewer)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(writing(page)).toContainText(words.paragraphs[1])
    await toProjectScreen(page)
    await dubbing(page)
    await expect(listed(page)).toHaveCount(5)
    expect(readFileSync(await saved(page, 'Download DAPT', info.outputPath('viewer.ttml')), 'utf8')).toContain(words.attested.line)
    server.close()
    await context.close()
  })
})
