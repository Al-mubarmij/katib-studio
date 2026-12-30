/**
 * VERSION HISTORY IN DOCS' SHAPE, ON THE DESK (ADR 0236 S-14), from
 * `docs/studio/reference/patterns/version-history-in-a-document.md`.
 *
 *  · File ▸ Version history ▸ See version history, or the Last edit clock at the top right, puts
 *    the list in the Properties dock's place, with no tabs, and the newest version on the page,
 *    read-only: Back at the top left, Restore this version at the top.
 *  · One list by time, a name above its time; "Only show named versions" at the top and "Show
 *    changes" at the foot; each version's More holds Restore this version, Name or Rename this
 *    version, and in a writer's own project the note of what changed.
 *  · File ▸ Version history ▸ Name current version… is a window, Save greyed until a name is
 *    typed.
 *  · Restore asks in one sentence that is true of the project: an own project's restore is one
 *    Undo away; a shared project's keeps the page as it is now in the history.
 *  · In a shared project each person has one colour: their caret's, their dot's in the list
 *    and their changes' on the version's page. No word counts, and no empty-state words.
 *
 * Runs in the desk's three engines, with a project in English and one in Arabic, at 1280×720,
 * at 1315×837 with both docks open and at 1440×900. Nothing overlaps, and nothing leaves the
 * window. The shared project's server is its own code (`shareStandIn.ts`). The phone's checks
 * are `phone-history-cuts.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test'
import { newProject } from './helpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const SIZES = [
  { name: '1280×720', width: 1280, height: 720, bothDocks: false },
  { name: '1315×837 with both docks open', width: 1315, height: 837, bothDocks: true },
  { name: '1440×900', width: 1440, height: 900, bothDocks: false },
] as const
type Size = (typeof SIZES)[number]

const WORDS = {
  en: {
    first: 'The first draft line.',
    second: ' A second pass.',
    third: ' Words after the save.',
    named: 'First full draft',
    shared: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
    ben: ' Ben wrote this.',
    ana: ' Ana wrote this.',
  },
  ar: {
    first: 'سطر المسودة الأولى.',
    second: ' مراجعة ثانية.',
    third: ' كلمات بعد الحفظ.',
    named: 'المسودة الأولى كاملة',
    shared: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
    ben: ' كتب بن هذا.',
    ana: ' كتبت آنا هذا.',
  },
} as const
type Language = keyof typeof WORDS

const SHOTS = new URL('../e2e-shots/S-14/', import.meta.url)
async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${test.info().project.name}-${name}.png`, SHOTS).pathname })
}

const history = (page: Page) => page.locator('aside[aria-label="Version history"]')
const lens = (page: Page) => page.locator('.vh-lens')
const rows = (page: Page) => history(page).locator('.ed-versions-item')
const rowNamed = (page: Page, name: string) => rows(page).filter({ has: page.locator('.vh-pick-name', { hasText: name }) })

/** File ▸ Version history ▸ `row`. */
async function versionMenu(page: Page, row: 'See version history' | 'Name current version…'): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Version history' }).click()
  await page.getByRole('menu', { name: 'Version history' }).getByRole('menuitem', { name: row }).click()
}

async function openBothDocks(page: Page): Promise<void> {
  for (const name of ['Navigator', 'Properties']) {
    const toggle = page.locator('.ed-statusbar').getByRole('button', { name, exact: true })
    if ((await toggle.getAttribute('aria-pressed')) !== 'true') await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  }
}

/** Types at the end of the first paragraph: per key in English, whole in Arabic
 *  (typing Arabic key by key is `arabicTyping.spec.ts`'s subject). */
async function typeAtEnd(page: Page, text: string, language: Language): Promise<void> {
  // In English, a click at the line's far right puts the caret after its last word.
  const para = page.locator('.pc-mount .ProseMirror .pc-para').first()
  const box = (await para.boundingBox())!
  if (language === 'ar') await para.click()
  else await para.click({ position: { x: box.width - 2, y: box.height / 2 } })
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.waitForTimeout(80)
  await page.keyboard.press('End')
  if (language === 'ar') await page.keyboard.insertText(text)
  else await page.keyboard.type(text)
}

/** Name current version…: the window, Save greyed until a name is typed, then Save. */
async function nameCurrentVersion(page: Page, name: string): Promise<void> {
  await versionMenu(page, 'Name current version…')
  const window = page.getByRole('dialog', { name: 'Name current version' })
  await expect(window).toBeVisible()
  const field = window.getByRole('textbox', { name: 'Name current version' })
  await expect(field).toBeFocused()
  const save = window.getByRole('button', { name: 'Save', exact: true })
  await expect(save).toHaveAttribute('aria-disabled', 'true')
  await expect(window.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible()
  await field.fill(name)
  await expect(save).not.toHaveAttribute('aria-disabled', 'true')
  await shot(page, `name-current-version-${name.length}`)
  await save.click()
  await expect(window).toBeHidden()
}

/** The history open: the list in the dock's place, no tabs, a version on the page read-only,
 *  Back at the top left and Restore at the top, and nothing overlapping or leaving the window. */
async function expectHistoryLayout(page: Page, size: Size): Promise<void> {
  await expect(history(page)).toBeVisible()
  await expect(page.locator('aside[aria-label="Properties"]')).toHaveCount(0)
  await expect(page.getByRole('tab')).toHaveCount(0)
  await expect(lens(page)).toBeVisible()
  await expect(lens(page).locator('.vh-page')).toHaveAttribute('contenteditable', 'false')
  expect(await page.locator('.pc-mount').evaluate((mount) => (mount as HTMLElement).hidden)).toBe(true)
  const geometry = await page.evaluate(() => {
    const box = (selector: string) => {
      const element = document.querySelector(selector)
      if (!element) return null
      const r = element.getBoundingClientRect()
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
    }
    const outside: string[] = []
    for (const element of document.querySelectorAll<HTMLElement>('aside[aria-label="Version history"] *, .vh-lens-header *, .vh-lens .ed-version-compare-header *')) {
      const r = element.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      if (getComputedStyle(element).visibility === 'hidden') continue
      if (r.left < -0.5 || r.right > window.innerWidth + 0.5 || r.top < -0.5 || r.bottom > window.innerHeight + 0.5) {
        // A row scrolled under the list's foot is inside its own scrollport, not out of the window.
        const port = element.closest('.ed-tabpanel')?.getBoundingClientRect()
        if (port && (r.bottom <= port.top || r.top >= port.bottom)) continue
        outside.push(`${element.className || element.tagName} ${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)}`)
      }
    }
    return {
      dock: box('aside[aria-label="Version history"]'),
      navigator: box('.ed-dock--left'),
      lens: box('.vh-lens'),
      back: box('.vh-back'),
      restore: box('.vh-restore'),
      title: box('.vh-lens-title'),
      foot: box('.vh-foot'),
      filter: box('aside[aria-label="Version history"] .vh-filter'),
      scrollWidth: document.scrollingElement!.scrollWidth,
      innerWidth: window.innerWidth,
      outside,
    }
  })
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.innerWidth)
  expect(geometry.outside).toEqual([])
  const { dock, lens: page_, back, restore, foot, filter, navigator } = geometry
  // The list is on the right of the page, in the dock's place; the page is between the docks.
  expect(dock!.right).toBeGreaterThan(size.width - 2)
  expect(page_!.right).toBeLessThanOrEqual(dock!.left + 1)
  if (size.bothDocks) expect(page_!.left).toBeGreaterThanOrEqual(navigator!.right - 1)
  // Back at the top left of the page, Restore at its top; neither on the other.
  expect(back!.left - page_!.left).toBeLessThan(80)
  expect(back!.top - page_!.top).toBeLessThan(80)
  expect(restore!.top - page_!.top).toBeLessThan(80)
  expect(restore!.left).toBeGreaterThanOrEqual(back!.right)
  // "Only show named versions" at the top of the list, "Show changes" at its foot.
  expect(filter!.top - dock!.top).toBeLessThan(120)
  expect(foot!.bottom).toBeGreaterThan(dock!.bottom - 2)
  expect(Math.round(size.height - foot!.bottom)).toBeGreaterThanOrEqual(0)
}

async function moreItems(page: Page, row: Locator): Promise<string[]> {
  await row.getByRole('button', { name: 'More' }).click()
  const menu = page.getByRole('menu', { name: 'More' })
  await expect(menu).toBeVisible()
  const items = (await menu.getByRole('menuitem').allInnerTexts()).map((text) => text.trim())
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  return items
}

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  for (const size of SIZES) {
    test.describe(`Version history, ${language === 'en' ? 'English' : 'Arabic'} project, ${size.name}`, () => {
      test.use({ viewport: { width: size.width, height: size.height } })

      test("a writer's own project: the list in the dock's place, naming, the filter, More, Show changes and Restore", async ({ page }) => {
        await newProject(page)
        if (language === 'ar') {
          await page.getByRole('menuitem', { name: 'File', exact: true }).click()
          await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Language' }).click()
          await page.getByRole('menu', { name: 'Language' }).getByRole('menuitemcheckbox', { name: 'Arabic', exact: true }).click()
        }
        if (size.bothDocks) await openBothDocks(page)
        const live = page.locator('.pc-mount .ProseMirror')

        await typeAtEnd(page, words.first, language)
        await nameCurrentVersion(page, words.named)
        await typeAtEnd(page, words.second, language)
        await page.keyboard.press('Meta+s')
        await expect(page.locator('.ed-statusbar')).toContainText('Saved')
        await typeAtEnd(page, words.third, language)
        await expect(live).toContainText(words.third.trim())

        // The Last edit clock, at the top right: its pointer says when, and it opens the list.
        const clock = page.getByRole('button', { name: 'Last edit', exact: true })
        await clock.hover()
        await expect(page.getByRole('tooltip')).toHaveText(/^Last edit /)
        const clockBox = (await clock.boundingBox())!
        expect(clockBox.x + clockBox.width).toBeGreaterThan(size.width * 0.75)
        expect(clockBox.y).toBeLessThan(80)
        await clock.click()

        await expect(rows(page)).toHaveCount(2)
        await expectHistoryLayout(page, size)
        // The newest version, the save, is on the page: the second pass, not the words after it.
        const newest = rows(page).first()
        await expect(newest.locator('.vh-pick')).toHaveAttribute('aria-pressed', 'true')
        await expect(newest.locator('.vh-pick-name')).toHaveCount(0)
        await expect(lens(page).locator('.vh-page')).toContainText(words.second.trim())
        await expect(lens(page).locator('.vh-page')).not.toContainText(words.third.trim())
        await expect(newest.locator('.ed-versions-meta')).toHaveText(/^[\d,]+ words$/)
        const named = rowNamed(page, words.named)
        await expect(named.locator('.vh-pick-when')).toBeVisible()
        if (language === 'ar') {
          expect(await named.locator('.vh-pick-name').evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
          expect(await lens(page).locator('.vh-page .pc-para').first().evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
          // It reads right to left from the row's start, as the Navigator's rows do, above its time.
          const nameBox = (await named.locator('.vh-pick-name').boundingBox())!
          const whenBox = (await named.locator('.vh-pick-when').boundingBox())!
          expect(Math.abs(nameBox.x - whenBox.x)).toBeLessThan(2)
        }
        await expect(history(page).locator('.ed-versions-empty')).toHaveCount(0)
        await shot(page, `own-${language}-${size.width}`)

        // Only show named versions.
        const namedOnly = history(page).getByRole('checkbox', { name: 'Only show named versions' })
        await namedOnly.check()
        await expect(rows(page)).toHaveCount(1)
        await expect(rows(page).first().locator('.vh-pick-name')).toHaveText(words.named)
        await namedOnly.uncheck()
        await expect(rows(page)).toHaveCount(2)

        // Each version's More.
        expect(await moreItems(page, newest)).toEqual(['Restore this version', 'Name this version', 'Say what changed'])
        expect(await moreItems(page, named)).toEqual(['Restore this version', 'Rename this version', 'Say what changed'])

        // Show changes: the save's additions are drawn, then the page is plain.
        const showChanges = history(page).locator('.vh-foot').getByRole('checkbox', { name: 'Show changes' })
        await expect(showChanges).toBeChecked()
        await expect(lens(page).locator('.vh-added').first()).toBeVisible()
        await showChanges.uncheck()
        await expect(lens(page).locator('.vh-added')).toHaveCount(0)
        await showChanges.check()

        // The named version, then Restore: one sentence, true of an own project; then Undo.
        await named.locator('.vh-pick').click()
        await expect(named.locator('.vh-pick')).toHaveAttribute('aria-pressed', 'true')
        await expect(lens(page).locator('.vh-page')).toContainText(words.first)
        await expect(lens(page).locator('.vh-page')).not.toContainText(words.second.trim())
        await lens(page).getByRole('button', { name: 'Restore this version' }).click()
        await expect(lens(page)).toContainText('Restore this version? Your current draft stays one Undo (⌘Z) away.')
        // The version's name and its time start together beside Back, in either language.
        const titleBox = (await lens(page).locator('.vh-lens-title h2').boundingBox())!
        const timeBox = (await lens(page).locator('.vh-lens-when').boundingBox())!
        expect(Math.abs(titleBox.x - timeBox.x)).toBeLessThan(2)
        await shot(page, `own-restore-${language}-${size.width}`)
        await lens(page).getByRole('button', { name: 'Restore', exact: true }).click()
        await expect(history(page)).toHaveCount(0)
        await expect(page.locator('aside[aria-label="Properties"]')).toBeVisible()
        await expect(live).toBeVisible()
        await expect(live).toContainText(words.first)
        await expect(live).not.toContainText(words.second.trim())
        await live.click()
        await page.keyboard.press('Meta+z')
        await expect(live).toContainText(words.third.trim())

        // Back, at the top left, returns to the page and brings the dock back.
        await versionMenu(page, 'See version history')
        await expect(lens(page)).toBeVisible()
        await page.locator('.vh-back').click()
        await expect(history(page)).toHaveCount(0)
        await expect(page.locator('aside[aria-label="Properties"]')).toBeVisible()
        await expect(live).toBeVisible()
      })

      test('a shared project: one colour a person, no word counts or empty words, naming on the server, and its restore sentence', async ({ browser, baseURL }) => {
        const server = new ShareStandIn(baseURL)
        try {
          const ana = server.person('ana')
          const ben = server.person('ben')
          const id = await server.createProject(ana, projectSeed(words.shared))
          await server.share(id, ana, ben, 'editor')
          const first = await openProject(browser, server, ana, id, language, size)
          const second = await openProject(browser, server, ben, id, language, size)
          const anaPage = first.page
          const room = server.rooms.get(id)!

          // Ben writes, a version is kept; then Ana writes, and another is kept.
          await typeAtEnd(second.page, words.ben, language)
          await expect.poll(() => server.textOf(id, 'doc-seeded'), { timeout: 20_000 }).toContain(words.ben.trim())
          await room.core.writeHistory()
          // Ana writes after Ben's words have reached her page, at its end.
          await expect(anaPage.locator('.pc-mount .ProseMirror')).toContainText(words.ben.trim())
          await typeAtEnd(anaPage, words.ana, language)
          await expect.poll(() => server.textOf(id, 'doc-seeded'), { timeout: 20_000 }).toContain(`${words.ben.trim()}${words.ana}`)
          await room.core.writeHistory()

          if (size.bothDocks) await openBothDocks(anaPage)
          await versionMenu(anaPage, 'See version history')
          await expect(rows(anaPage).first()).toBeVisible()
          await expectHistoryLayout(anaPage, size)
          await expect(rows(anaPage).first().locator('.vh-pick')).toHaveAttribute('aria-pressed', 'true')
          await expect(lens(anaPage).locator('.vh-page')).toContainText(words.ana.trim())
          await expect(history(anaPage).locator('.ed-versions-meta')).toHaveCount(0)
          await expect(history(anaPage).locator('.ed-versions-empty')).toHaveCount(0)

          // Ben's dot in the list, Ben's changes on the version's page and Ben's face on Ana's
          // page share one colour.
          const benRow = rows(anaPage).filter({ has: anaPage.locator('.vh-editors li', { hasText: 'ben' }) }).first()
          await expect(benRow).toBeVisible()
          await benRow.locator('.vh-pick').click()
          await expect(lens(anaPage).locator('.vh-page')).toContainText(words.ben.trim())
          const colours = await anaPage.evaluate(() => {
            const dotOf = (name: string) =>
              [...document.querySelectorAll('aside[aria-label="Version history"] .vh-editors li')].find((li) => li.textContent?.trim() === name)?.querySelector('.vh-dot')
            const benDot = dotOf('ben')
            const face = document.querySelector('.people-face[aria-label="ben"]')
            const added = document.querySelector('.vh-lens .vh-added[data-color-index]')
            return {
              dotIndex: benDot?.getAttribute('data-color-index') ?? null,
              faceIndex: face?.getAttribute('data-color-index') ?? null,
              addedIndex: added?.getAttribute('data-color-index') ?? null,
              dot: benDot ? getComputedStyle(benDot).backgroundColor : null,
              face: face ? getComputedStyle(face).borderTopColor : null,
            }
          })
          expect(colours.dotIndex).not.toBeNull()
          expect(colours.dotIndex).toBe(colours.faceIndex)
          expect(colours.addedIndex).toBe(colours.dotIndex)
          expect(colours.dot).toBe(colours.face)
          await shot(anaPage, `shared-${language}-${size.width}`)

          // More in a shared project: no note of what changed.
          expect(await moreItems(anaPage, benRow)).toEqual(['Restore this version', 'Name this version'])

          // Name current version: the server names the page as it is now, and the list shows it.
          await anaPage.locator('.vh-back').click()
          await expect(history(anaPage)).toHaveCount(0)
          await nameCurrentVersion(anaPage, words.named)
          await expect(anaPage.locator('.toast__text')).toHaveText(`Named \u2068${words.named}\u2069.`)
          await versionMenu(anaPage, 'See version history')
          await expect(rows(anaPage).first().locator('.vh-pick-name')).toHaveText(words.named)
          const namedOnly = history(anaPage).getByRole('checkbox', { name: 'Only show named versions' })
          await namedOnly.check()
          await expect(rows(anaPage)).toHaveCount(1)
          await namedOnly.uncheck()

          // Restore Ben's version: one sentence, true of a shared project.
          const benAgain = rows(anaPage).filter({ has: anaPage.locator('.vh-editors li', { hasText: 'ben' }) }).last()
          await benAgain.locator('.vh-pick').click()
          await lens(anaPage).getByRole('button', { name: 'Restore this version' }).click()
          await expect(lens(anaPage)).toContainText('Restore this version? The page as it is now stays in the history.')
          await lens(anaPage).getByRole('button', { name: 'Restore', exact: true }).click()
          await expect(history(anaPage)).toHaveCount(0)
          await expect.poll(() => server.textOf(id, 'doc-seeded'), { timeout: 20_000 }).not.toContain(words.ana.trim())
          // The page as it was before the restore is in the history.
          await versionMenu(anaPage, 'See version history')
          await expect(rows(anaPage).first()).toBeVisible()
          await first.context.close()
          await second.context.close()
        } finally {
          server.close()
        }
      })
    })
  }
}

for (const language of ['en', 'ar'] as const)
  test(`${language}: a page of a shared project nobody has written in yet has no version, and says so beside the page as it is`, async ({ browser, baseURL }) => {
    const words = WORDS[language]
    const size = SIZES[0]
    const server = new ShareStandIn(baseURL)
    const ana = server.person('ana')
    const id = await server.createProject(ana, projectSeed(words.shared))
    const { context, page } = await openProject(browser, server, ana, id, language, size)
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Add document/ }).first().click()
    await page.getByRole('menuitem', { name: 'Add a Short' }).click()
    await expect(page.locator('.pc-mount .ProseMirror')).not.toContainText(words.shared.body)
    await versionMenu(page, 'See version history')
    await expect(history(page).locator('.ed-versions-empty')).toHaveText('No versions yet.')
    await expect(lens(page).locator('.vh-page h2').first()).toBeVisible()
    await shot(page, `shared-none-${language}`)
    await page.locator('.vh-back').click()
    await expect(history(page)).toHaveCount(0)
    await context.close()
    server.close()
  })

/** A desk on the stand-in, signed in as `person`, with the project open from its link. */
async function openProject(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: Language, size: Size): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: size.width, height: size.height }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(WORDS[language].shared.body)
  return { context, page }
}
