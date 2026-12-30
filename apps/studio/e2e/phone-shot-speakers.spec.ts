/**
 * WHO SPEAKS A SHOT, ON A PHONE (VD-13, ADR 0257; ADR 0247). The record is
 * `reference/patterns/who-speaks-a-line.md`; the desk's checks are `shotSpeakers.spec.ts`; the project
 * is `shotSpeakersSeed.ts`'s.
 *
 *  · a shot has a Speaker row over Delivery; it opens the names in their order, the shot's ticked, and
 *    a tap puts one on the shot;
 *  · New speaker and Rename each open one field; Return and Back keep the name; Rename changes every
 *    shot with it and says so, with Undo;
 *  · the list's rows say who speaks; a viewer's names are greyed.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed, MAY_NOT } from './greyed'
import { writing } from './phoneDocument'
import { PHONE_SIZES, bar, expectNoSidewaysScroll, expectRows, openInstrument, openProjectByTouch, toProjectScreen } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { SPEAKERS, bodyOf, offered, speakerDeliverables, writeSpeakersProject, type SpeakersLanguage } from './shotSpeakersSeed'

const SHOTS = process.env.VD13_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const screen = (page: Page) => page.locator('.phone-instrument')
const heading = (page: Page, name: string) => expect(bar(page).getByRole('heading', { level: 1, name, exact: true })).toBeVisible()
const shotRow = (page: Page, number: number) => screen(page).locator('.phone-item').nth(number - 1)
const speakerRow = (page: Page) => screen(page).locator('.phone-shot__choices .phone-item').first()
const names = (page: Page): Locator => screen(page).locator('.phone-options .phone-item')
const act = (page: Page, name: string) => screen(page).getByRole('button', { name, exact: true })
const back = (page: Page, to: string) => bar(page).getByRole('button', { name: `Back to ${to}` }).tap()

async function shotList(page: Page): Promise<void> {
  await openInstrument(page, 'Deliverables')
  await screen(page).locator('.phone-item').filter({ hasText: 'Shot list' }).first().locator('.phone-item__main').tap()
  await heading(page, 'Shot list')
}
async function start(page: Page, language: SpeakersLanguage): Promise<void> {
  await writeSpeakersProject(page, language)
  await openProjectByTouch(page, SPEAKERS[language].project)
  await expect(writing(page)).toContainText(SPEAKERS[language].lines[0])
  await toProjectScreen(page)
  await shotList(page)
}
/** The second line of a shot's row in the list. */
const listed = (page: Page, number: number) => shotRow(page, number).locator('.phone-item__line2')
/** The edge a line's words start from, by the ink: a line that runs from the right is against its right edge. */
const startsAt = (line: Element): 'left' | 'right' => {
  const range = document.createRange()
  range.selectNodeContents(line)
  const ink = range.getBoundingClientRect()
  const box = line.getBoundingClientRect()
  return ink.left - box.left < box.right - ink.right ? 'left' : 'right'
}
/** The shot's own screen, and the names its Speaker row opens. */
async function openNames(page: Page, number: number, label: string): Promise<void> {
  await shotRow(page, number).locator('.phone-item__main').tap()
  await heading(page, `Shot ${number}`)
  await expect(speakerRow(page)).toContainText(label)
  await speakerRow(page).locator('.phone-item__main').tap()
  await heading(page, label)
}
const said = async (page: Page, ...speakers: (string | null)[]) => {
  for (const [index, name] of speakers.entries()) {
    if (name) await expect(shotRow(page, index + 1)).toContainText(name)
    else for (const each of ['سالم الحداد', 'Mona Aziz', 'Thomas Reed', 'منى عزيز']) await expect(shotRow(page, index + 1)).not.toContainText(each)
  }
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = SPEAKERS[language]
    const [first, second] = words.rows

    test.describe(`who speaks a shot at ${size.width}×${size.height}, ${language === 'en' ? 'English' : 'Arabic'}`, () => {
      test.use({ viewport: size })

      test('the names in their order, a tap puts one on the shot, and the list says who speaks', async ({ page }) => {
        await start(page, language)
        await said(page, null, first, second)
        // Its number, its times and its speaker stand under its passage, on the passage's side; the third is in the other language.
        for (const number of [2, 3]) expect(await listed(page, number).evaluate(startsAt), `shot ${number}`).toBe((language === 'ar') === (number === 2) ? 'right' : 'left')
        await shot(page, `${language}-list`)
        await openNames(page, 1, words.column)
        await expect(names(page)).toHaveText(['—', ...offered(language)])
        await expect(names(page).first().getByRole('radio')).toBeChecked()
        // One without a speaker has no name to rename.
        await expect(act(page, 'New speaker')).toBeVisible()
        await expect(act(page, 'Rename')).toHaveCount(0)
        await expectRows(screen(page).locator('.phone-item'))
        await expectNoSidewaysScroll(page, 'the names')
        // An Arabic name starts at its line's right edge, an English one at its left: where the ink is.
        const drawn = (index: number) => names(page).nth(index).locator('.phone-item__line1').evaluate(startsAt)
        expect([await drawn(1), await drawn(2)]).toEqual(language === 'en' ? ['right', 'left'] : ['left', 'right'])
        await shot(page, `${language}-names`)
        await names(page).filter({ hasText: second }).locator('.phone-item__main').tap()
        await heading(page, 'Shot 1')
        await expect(speakerRow(page)).toContainText(second)
        await shot(page, `${language}-shot`)
        await back(page, 'Shot list')
        await said(page, second, first, second)
        // The dash takes it off again.
        await openNames(page, 1, words.column)
        await names(page).first().locator('.phone-item__main').tap()
        await heading(page, 'Shot 1')
        await expect(speakerRow(page)).toContainText('—')
      })

      test('New speaker and Rename: Return and Back keep the name; Rename is every shot’s, with Undo', async ({ page }) => {
        await start(page, language)
        await openNames(page, 1, words.column)
        await act(page, 'New speaker').tap()
        await heading(page, 'New speaker')
        const field = screen(page).getByRole('textbox', { name: words.column })
        await expect(field).toBeFocused()
        await expect(field).toHaveValue('')
        await page.keyboard.insertText(second)
        await shot(page, `${language}-new`)
        await page.keyboard.press('Enter')
        await heading(page, 'Shot 1')
        await expect(speakerRow(page)).toContainText(second)

        await speakerRow(page).locator('.phone-item__main').tap()
        await act(page, 'Rename').tap()
        await heading(page, 'Rename')
        await expect(field).toHaveValue(second)
        await field.fill(words.respelled)
        await back(page, words.column)
        await heading(page, words.column)
        await expect(names(page).filter({ hasText: words.respelled }).getByRole('radio')).toBeChecked()
        await expect(names(page).filter({ hasText: second })).toHaveCount(language === 'en' ? 1 : 1)
        const notice = page.getByText(`Renamed “${second}” to “${words.respelled}”.`)
        await expect(notice).toBeVisible()
        await shot(page, `${language}-renamed`)
        await page.getByRole('button', { name: 'Undo', exact: true }).tap()
        await expect(names(page).filter({ hasText: second }).getByRole('radio')).toBeChecked()
        await back(page, 'Shot 1')
        await back(page, 'Shot list')
        await said(page, second, first, second)

        // An empty field, and the phone's own Back, change nothing.
        await openNames(page, 2, words.column)
        await act(page, 'New speaker').tap()
        await heading(page, 'New speaker')
        await page.goBack()
        await heading(page, words.column)
        await expect(names(page).filter({ hasText: first }).getByRole('radio')).toBeChecked()
        await page.goBack()
        await heading(page, 'Shot 2')
      })
    })
  }
}

test.describe('who speaks a shot, one size', () => {
  test.use({ viewport: PHONE_SIZES[0] })

  test('kept on the phone after a reload', async ({ page }) => {
    const words = SPEAKERS.ar
    await start(page, 'ar')
    await openNames(page, 1, words.column)
    await names(page).filter({ hasText: words.card }).locator('.phone-item__main').tap()
    await expect(speakerRow(page)).toContainText(words.card)
    await expect
      .poll(() =>
        page.evaluate(async () => {
          const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const request = indexedDB.open('katib-studio')
            request.onsuccess = () => resolve(request.result)
            request.onerror = () => reject(request.error ?? new Error('no store'))
          })
          const document = await new Promise<{ deliverables: { shots: { speaker?: string }[] } }>((resolve) => {
            const request = db.transaction('documents').objectStore('documents').get('speakers-doc')
            request.onsuccess = () => resolve(request.result as never)
          })
          db.close()
          return document.deliverables.shots[0]!.speaker ?? ''
        }),
      )
      .toBe(words.card)
  })

  test('in a shared project a viewer reads the names, greyed, and a press says why', async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const words = SPEAKERS.ar
    const [first, second] = words.rows
    const server = new ShareStandIn(baseURL)
    const [owner, viewer] = [server.person('maya'), server.person('omar')]
    const id = await server.createProject(
      owner,
      projectSeed(
        { project: words.project, document: words.project, heading: words.section, body: bodyOf('ar') },
        { project: 'project-vd13', document: 'doc-vd13' },
        { deliverables: speakerDeliverables('ar', 's1') },
      ),
    )
    await server.share(id, owner, viewer, 'viewer')
    const context = await browser.newContext({ viewport: PHONE_SIZES[0], ...STAND_IN_BROWSER })
    server.signIn(context, viewer)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(writing(page)).toContainText(words.lines[0])
    await toProjectScreen(page)
    await shotList(page)
    await said(page, null, first, second)
    await shotRow(page, 2).locator('.phone-item__main').tap()
    await heading(page, 'Shot 2')
    await expect(speakerRow(page)).toContainText(first)
    const speaker = speakerRow(page).locator('.phone-item__main')
    await expectGreyed(speaker)
    await speaker.tap({ force: true })
    await expect(page.locator('.toast__text')).toHaveText(MAY_NOT.viewer)
    await expect(names(page)).toHaveCount(0)
    await shot(page, 'ar-viewer')
    server.close()
    await context.close()
  })
})
