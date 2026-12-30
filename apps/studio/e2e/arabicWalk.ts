/**
 * The steps the walk over every screen with Arabic in it shares (ADR 0243, "What holds it"): a project of
 * Arabic writing opened on a desk, a tablet or a phone, every row of its tree, every window of its menus.
 * What is measured is `arabicMeasure.ts`; the words are `arabicSeed.ts`. Not a `.spec` file.
 */
import { expect, type Browser, type BrowserContextOptions, type Locator, type Page } from '@playwright/test'
import type { ArabicWalk } from './arabicMeasure'
import { toProjectScreen } from './phoneHelpers'
import { STAND_IN_BROWSER, type ShareStandIn, type StandInPerson } from './shareStandIn'

export const DESK: BrowserContextOptions = { viewport: { width: 1440, height: 1000 } }
/** Narrower than anything on it was drawn for: a small laptop's window beside another. */
export const NARROW_DESK: BrowserContextOptions = { viewport: { width: 1100, height: 760 } }

export const OWNER = ['مها الطيّب', 'maha@example.com'] as const
export const OTHER = ['أحمد عثمان الطويل اسمه', 'ahmed@example.com'] as const

/** A page of somebody's own, whose device is in Arabic. */
export async function pageOf(browser: Browser, server: ShareStandIn | null, person: StandInPerson | null, use: BrowserContextOptions): Promise<Page> {
  const context = await browser.newContext({ locale: 'ar-SA', reducedMotion: 'reduce', ...STAND_IN_BROWSER, ...use })
  if (server) {
    if (person) server.signIn(context, person)
    await server.attach(context)
  }
  await context.addInitScript(() => {
    window.print = () => {}
  })
  const page = await context.newPage()
  page.setDefaultTimeout(6_000)
  page.setDefaultNavigationTimeout(30_000)
  return page
}

const tree = (page: Page): Locator => page.getByRole('treeitem')
export const treeRow = (page: Page, label: string | RegExp): Locator => tree(page).filter({ has: page.locator('.pt-label').getByText(label, { exact: true }) }).first()

/** A shared project open on the desk or the tablet. */
export async function openProject(page: Page, id: string): Promise<void> {
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ed-project-stage, .ProseMirror, .phone-bar, [role=treeitem]').filter({ visible: true }).first()).toBeVisible({ timeout: 25_000 })
  await expect(page.locator('.ed-status-line, [aria-busy="true"]').filter({ visible: true })).toHaveCount(0, { timeout: 10_000 }).catch(() => {})
}

/** Every branch of the tree open. */
async function branches(page: Page): Promise<string[]> {
  await expect(tree(page).first()).toBeVisible({ timeout: 25_000 })
  for (let more = 0; more < 40; more++) {
    const shut = page.locator('[role=treeitem][aria-expanded=false] .pt-twisty-hit').first()
    if (!(await shut.isVisible())) break
    await shut.click({ timeout: 1_500 }).catch(() => {})
  }
  return page.locator('[role=treeitem] .pt-label').allTextContents()
}

/** The Navigator on the screen: a pane beside the page may have taken its place. */
export async function navigator(page: Page): Promise<void> {
  const button = page.locator('.ed-statusbar').getByRole('button', { name: 'Navigator', exact: true })
  // The button shuts it as well, so its own state is asked and not whether a row has been drawn yet.
  if (!(await tree(page).first().isVisible()) && (await button.getAttribute('aria-pressed')) !== 'true') await button.click()
}

/** A row of the tree pressed, its branch opened first where it is shut. */
export async function press(page: Page, label: string | RegExp, button: 'left' | 'right' = 'left'): Promise<void> {
  await navigator(page)
  if (!(await treeRow(page, label).isVisible())) await branches(page)
  const row = treeRow(page, label).locator('.pt-label')
  // A menu shuts when what is under it moves, so the row is brought to its place first. The tree draws its
  // rows afresh while a project loads, and a row that has gone is asked for again.
  await expect(() => row.scrollIntoViewIfNeeded({ timeout: 2_000 })).toPass({ timeout: 10_000 })
  if (button === 'right') await page.waitForTimeout(150)
  await row.click({ button })
}

/** Every row of the project's tree pressed, in its order, and what comes up looked at. */
export async function everyRow(walk: ArabicWalk, page: Page, called: string, { skip, most = 60 }: { skip?: RegExp; most?: number } = {}): Promise<void> {
  const pressed = new Set<string>()
  let labels: string[] = []
  await walk.to(page, `${called}, as it opens`, async () => (labels = await branches(page)))
  for (const label of labels) {
    if (pressed.has(label) || pressed.size >= most || skip?.test(label)) continue
    pressed.add(label)
    await walk.to(page, `${called} › ${label}`, () => press(page, label))
  }
}

/** A path of the menu bar's: `['File', 'Version history', /^Name/]`. */
export async function menu(page: Page, first: string, ...rest: (string | RegExp)[]): Promise<void> {
  await page.getByRole('menubar').getByRole('menuitem', { name: first, exact: true }).click()
  for (const name of rest) await page.getByRole('menu').getByRole('menuitem', { name }).or(page.getByRole('menu').getByRole('menuitemcheckbox', { name })).first().click()
}

/** What is over the page put away. */
export async function away(page: Page): Promise<void> {
  for (let press = 0; press < 4 && (await page.locator('[role="menu"]:visible, [role="dialog"]:visible, [role="alertdialog"]:visible, [role="listbox"]:visible').count()) > 0; press++) await page.keyboard.press('Escape')
}

/** What opens a file of the device's, or gives one. */
const A_FILE = /\.ktb|\.docx|ad sheet/

/** Every menu, and every item of it that opens a window (they end in an ellipsis), one after another. */
export async function everyWindow(walk: ArabicWalk, page: Page, id: string, called: string): Promise<void> {
  for (const top of ['File', 'Edit', 'Insert', 'Markers', 'View']) {
    await openProject(page, id)
    if (!(await walk.to(page, `${called}, the ${top} menu`, () => menu(page, top)))) continue
    const items = await page.locator('.ed-menu-drop [role^="menuitem"]:not([aria-disabled="true"]) > .ed-menu-label').allTextContents()
    await away(page)
    for (const item of items.filter((each) => each.endsWith('…') && !A_FILE.test(each))) {
      await walk.to(page, `${called}, ${top} › ${item}`, () => menu(page, top, item))
      // An item may leave a window, a field to type a name in or another page behind it.
      await openProject(page, id)
    }
  }
}

/** Each step from the project as it opens: what one leaves on the screen is not under the next. */
export async function eachFresh(walk: ArabicWalk, page: Page, id: string, called: string, steps: Readonly<Record<string, (page: Page) => Promise<unknown>>>): Promise<void> {
  for (const [name, step] of Object.entries(steps))
    await walk.to(page, `${called}, ${name}`, async () => {
      await openProject(page, id)
      await step(page)
    })
}

/** A name to press, or what to press where a screen's own words do not name it. */
export type PhoneStep = string | RegExp | ((page: Page) => Locator)
/** The first row of the list on the screen. */
export const firstRow = (page: Page): Locator => page.locator('.phone-item__main:visible').first()

const named = (page: Page, name: PhoneStep): Locator =>
  typeof name === 'function'
    ? name(page)
    : page.getByRole('button', { name, exact: typeof name === 'string' }).or(page.getByRole('menuitem', { name, exact: typeof name === 'string' })).or(page.getByRole('menuitemcheckbox', { name, exact: typeof name === 'string' })).filter({ visible: true })

/** On a phone: from the project's own screen, each name pressed in turn, and the screen it leads to
 *  looked at from its top and further down. */
export async function byTouch(walk: ArabicWalk, page: Page, id: string, called: string, steps: readonly PhoneStep[], page_?: string): Promise<void> {
  const screen = [called, ...steps.map((step) => (typeof step === 'function' ? 'a row' : step))].join(' › ').replace(/[/^\\]/g, '')
  const came = await walk.to(page, screen, async () => {
    await page.goto(`/?project=${id}`)
    await toProjectScreen(page)
    // Some rows belong to the page last open.
    if (page_ && steps[0] !== undefined && !(await named(page, steps[0]).first().isVisible().catch(() => false))) {
      await page.locator('.phone-item__main:visible').filter({ hasText: page_ }).first().tap()
      await toProjectScreen(page)
    }
    for (const name of steps) {
      await named(page, name).last().tap()
      await page.waitForTimeout(250)
    }
  })
  if (!came) return
  const further = await page.evaluate(() => {
    const tall = [document.scrollingElement!, ...document.querySelectorAll('body *')].filter((each) => each.scrollHeight > each.clientHeight + 200 && each.clientHeight > 400 && (each === document.scrollingElement || /auto|scroll/.test(getComputedStyle(each).overflowY)))
    const box = tall.at(-1)
    if (!box) return false
    box.scrollTop = box.clientHeight * 0.85
    return box.scrollTop > 100
  })
  if (further) await walk.look(page, `${screen}, further down`)
}
