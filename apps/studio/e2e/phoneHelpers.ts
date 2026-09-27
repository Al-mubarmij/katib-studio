/**
 * Shared steps and measures for the phone and tablet checks (ADR 0247, ADR 0246).
 *
 * Every step is one a writer takes, in touch-shaped input: `tap()`, a held press, a swipe,
 * the browser's own Back (`page.goBack()`). Playwright gives no swipe or held press for a
 * touch screen, so those two are pointer events of type `touch`, dispatched on the element
 * the finger lands on — the same events a real finger produces in both engines, without
 * the browser's own scrolling, which these checks do not need.
 *
 * Every measure reads the screen: boxes from `getBoundingClientRect`, direction from the
 * computed style, words from the accessibility tree.
 */
import { expect, type Locator, type Page } from '@playwright/test'

/** The two phone windows ADR 0247 names. */
export const PHONE_SIZES = [
  { width: 375, height: 812 },
  { width: 430, height: 932 },
] as const

/** The two tablet windows ADR 0247 names. */
export const TABLET_SIZES = [
  { width: 744, height: 1133 },
  { width: 1024, height: 1366 },
] as const

/** Content in each language the checks run with: project titles, section titles, text. */
export const CONTENT = {
  en: { title: 'The Andalus episode', second: 'Notes on Cordoba', text: 'An opening line.', word: 'opening' },
  ar: { title: 'حلقة عن الأندلس', second: 'ملاحظات عن قرطبة', text: 'هذه فقرة عربية كاملة.', word: 'عربية' },
} as const
export type ContentLanguage = keyof typeof CONTENT
export const LANGUAGES: readonly ContentLanguage[] = ['en', 'ar']

/** The platforms' smallest target: Apple's 44pt (Material asks 48dp; rows meet both). */
export const MIN_TARGET = 44
/** A list row, ruled 48px (ADR 0247 point 9). */
export const ROW = 48

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox()
  expect(box, 'the element is on screen').not.toBeNull()
  return box!
}

/** Nothing leaves the window sideways, and the page itself never scrolls sideways. */
export async function expectInsideWindow(page: Page, locators: Locator[] = []): Promise<void> {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  expect(scrollWidth, 'the page does not scroll sideways').toBeLessThanOrEqual(innerWidth)
  for (const locator of locators) {
    const box = await boxOf(locator)
    expect(box.x, 'starts inside the window').toBeGreaterThanOrEqual(-0.5)
    expect(box.x + box.width, 'ends inside the window').toBeLessThanOrEqual(innerWidth + 0.5)
  }
}

/**
 * Nothing on the screen scrolls sideways (ADR 0247): no element sits scrolled sideways, none
 * can be moved sideways by a script (which is what a focus or a scroll-into-view does to a box
 * that hides what it overflows), and the top bar starts at the window's left edge. Every element
 * is tried, the sheets on `body` included, because the fault is anywhere a box both overflows
 * and scrolls. A box one pixel square is passed over: a visually hidden name (`w-visually-hidden`)
 * shows nothing to slide.
 */
export async function expectNoSidewaysScroll(page: Page, where: string): Promise<void> {
  const found = await page.evaluate(() => {
    const nameOf = (el: Element) =>
      `${el.tagName.toLowerCase()}${[...el.classList].map((name) => `.${name}`).join('')}`
    const every = [document.scrollingElement ?? document.documentElement, ...document.querySelectorAll('body *')]
    const scrolled: string[] = []
    const movable: string[] = []
    for (const el of every) {
      const rect = el.getBoundingClientRect()
      if (el !== document.scrollingElement && rect.width <= 1 && rect.height <= 1) continue
      const at = el.scrollLeft
      if (at !== 0) scrolled.push(`${nameOf(el)} at ${at}`)
      el.scrollLeft = 100_000
      const pushedRight = el.scrollLeft
      el.scrollLeft = -100_000
      const pushedLeft = el.scrollLeft
      el.scrollLeft = at
      if (pushedRight !== at || pushedLeft !== at) {
        movable.push(`${nameOf(el)}: ${el.scrollWidth} wide in ${el.clientWidth}, overflow-x ${getComputedStyle(el).overflowX}`)
      }
    }
    const bar = [...document.querySelectorAll('.phone-bar')].find((el) => el.getBoundingClientRect().width > 0)
    return { scrolled, movable, barLeft: bar ? bar.getBoundingClientRect().left : null }
  })
  expect(found.scrolled, `${where}: nothing sits scrolled sideways`).toEqual([])
  expect(found.movable, `${where}: nothing can be scrolled sideways`).toEqual([])
  expect(found.barLeft, `${where}: the top bar starts at the window's left edge`).toBe(0)
}

/** No two of these boxes overlap. */
export async function expectNoOverlap(locators: Locator[]): Promise<void> {
  const boxes = await Promise.all(locators.map(boxOf))
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]!
      const b = boxes[j]!
      const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
      const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
      expect(overlapX > 0.5 && overlapY > 0.5, `boxes ${i} and ${j} overlap`).toBe(false)
    }
  }
}

/** Every visible control inside `root` is at least 44 by 44. */
export async function expectTargets(root: Locator, min = MIN_TARGET): Promise<void> {
  const sizes = await root.evaluate((element) => {
    const controls = element.querySelectorAll<HTMLElement>('button, a[href], input, [role="menuitem"], select')
    return [...controls]
      .filter((control) => {
        const style = getComputedStyle(control)
        const rect = control.getBoundingClientRect()
        return style.visibility !== 'hidden' && style.display !== 'none' && rect.width > 0 && rect.height > 0
      })
      .map((control) => {
        const rect = control.getBoundingClientRect()
        return { name: control.getAttribute('aria-label') ?? control.textContent?.trim() ?? control.tagName, width: rect.width, height: rect.height }
      })
  })
  expect(sizes.length, 'the surface holds controls').toBeGreaterThan(0)
  for (const size of sizes) {
    expect(size.height, `${size.name} is ${min}px tall at least`).toBeGreaterThanOrEqual(min - 0.5)
    expect(size.width, `${size.name} is ${min}px wide at least`).toBeGreaterThanOrEqual(min - 0.5)
  }
}

/** Each of these rows is 48px tall at least. */
export async function expectRows(rows: Locator, min = ROW): Promise<void> {
  const count = await rows.count()
  expect(count, 'there are rows').toBeGreaterThan(0)
  for (let i = 0; i < count; i++) {
    const box = await boxOf(rows.nth(i))
    expect(box.height, `row ${i} is ${min}px tall at least`).toBeGreaterThanOrEqual(min - 0.5)
  }
}

/** The row runs the window's width, edge to edge (M3 Lists: "Lists should extend
 *  edge-to-edge in compact windows"). */
export async function expectEdgeToEdge(page: Page, row: Locator): Promise<void> {
  const box = await boxOf(row)
  const width = page.viewportSize()!.width
  expect(box.x).toBeLessThanOrEqual(0.5)
  expect(box.x + box.width).toBeGreaterThanOrEqual(width - 0.5)
}

/** The resolved direction of the text inside `locator` (its first `bdi`, or itself). */
export async function directionOf(locator: Locator): Promise<string> {
  return locator.evaluate((element) => {
    const inner = element.querySelector('bdi') ?? element
    return getComputedStyle(inner).direction
  })
}

/** The direction a line of this language reads in. */
export const directionFor = (language: ContentLanguage) => (language === 'ar' ? 'rtl' : 'ltr')

/** Where a finger lands: the middle of the box, or `at` across it (0 to 1). */
async function pointIn(locator: Locator, at = 0.5): Promise<{ x: number; y: number }> {
  const box = await boxOf(locator)
  return { x: box.x + box.width * at, y: box.y + box.height / 2 }
}

async function touch(locator: Locator, type: string, x: number, y: number): Promise<void> {
  await locator.dispatchEvent(type, {
    pointerType: 'touch',
    pointerId: 7,
    isPrimary: true,
    clientX: x,
    clientY: y,
    button: type === 'pointermove' ? -1 : 0,
    buttons: type === 'pointerup' ? 0 : 1,
    bubbles: true,
    cancelable: true,
  })
}

/** Touch and hold, then lift (HIG Gestures: "Touch and hold"). */
export async function longPress(page: Page, locator: Locator, holdMs = 700): Promise<void> {
  const { x, y } = await pointIn(locator)
  await touch(locator, 'pointerdown', x, y)
  await page.waitForTimeout(holdMs)
  await touch(locator, 'pointerup', x, y)
}

/**
 * Swipe the row towards the leading edge by `fraction` of its width: 0.35 reveals its act,
 * 0.9 is a full swipe (M3 Lists: "A full swipe triggers this action").
 */
export async function swipeRow(page: Page, row: Locator, fraction: number): Promise<void> {
  const box = await boxOf(row)
  const y = box.y + box.height / 2
  const start = box.x + box.width * 0.92
  const end = start - box.width * fraction
  await touch(row, 'pointerdown', start, y)
  const steps = 8
  for (let i = 1; i <= steps; i++) {
    await touch(row, 'pointermove', start + ((end - start) * i) / steps, y)
    await page.waitForTimeout(16)
  }
  await touch(row, 'pointerup', end, y)
}

/** Drag from one point of an element straight down by `dy` pixels (a sheet's grabber). */
export async function dragDown(page: Page, locator: Locator, dy: number): Promise<void> {
  const { x, y } = await pointIn(locator)
  await touch(locator, 'pointerdown', x, y)
  const steps = 8
  for (let i = 1; i <= steps; i++) {
    await touch(locator, 'pointermove', x, y + (dy * i) / steps)
    await page.waitForTimeout(16)
  }
  await touch(locator, 'pointerup', x, y + dy)
}

/** Drag from one point of an element straight up by `dy` pixels. */
export async function dragUp(page: Page, locator: Locator, dy: number): Promise<void> {
  await dragDown(page, locator, -dy)
}

/** A fresh studio: the library, with nothing in it. */
export async function openStudio(page: Page, query = ''): Promise<void> {
  await page.goto(`/${query}`)
  await expect(page.getByRole('button', { name: 'New project' })).toBeVisible()
}

/**
 * Write a line into the open document's first section and wait for it to be saved. On a phone
 * a writer's own project saves as it changes (ADR 0247 point 7), a moment after the writing
 * stops; the library's search reads what is saved.
 */
export async function writeAndSave(page: Page, text: string): Promise<void> {
  await page.locator('.ProseMirror p').first().tap()
  await page.keyboard.type(text)
  // The save lands in the durable store a moment later; read it there (the seam
  // `recoveryBanner.spec.ts` reads), so a reload after this finds the line.
  await expect
    .poll(() =>
      page.evaluate(async (line) => {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          // At whatever version the studio has it (no number: the store's own, never a lower one).
          const req = indexedDB.open('katib-studio')
          req.onsuccess = () => resolve(req.result)
          req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed'))
        })
        const all = await new Promise<unknown[]>((resolve, reject) => {
          const req = db.transaction('documents', 'readonly').objectStore('documents').getAll()
          req.onsuccess = () => resolve(req.result as unknown[])
          req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed'))
        })
        db.close()
        return JSON.stringify(all).includes(line)
      }, text),
    )
    .toBe(true)
}

/**
 * A new project by touch: New project (the phone's create button, or from 600 the library's
 * own button) opens the New project window (ADR 0243); the kind's row, the language when one is
 * named (the window's Language row, the owner's ruling of 2026-09-26), then Create. The one way
 * every check makes a project by touch, so a change to the window changes one place.
 */
export async function newProjectByTouch(page: Page, kind = 'YouTube video', language?: string): Promise<void> {
  await page.getByRole('button', { name: 'New project' }).tap()
  // On a phone the window's name is its page's ("New project", then "Language"), so it is found
  // by its class; from 600 by its name.
  const window = isPhone(page) ? page.locator('.phone-new-project[role="dialog"]') : page.getByRole('dialog', { name: 'New project' })
  if (isPhone(page)) {
    // On a phone the create button's menu comes first, a sheet titled "New" (§4.1), and the
    // window's kinds and languages are option lists, each its name over its line (§4.3).
    await page.getByRole('menu', { name: 'New' }).getByRole('menuitem', { name: 'New project…' }).tap()
    const option = (list: Locator, label: string) =>
      list.locator('label.phone-option').filter({ has: page.locator('.phone-item__line1', { hasText: new RegExp(`^${label}$`) }) })
    await option(window, kind).tap()
    if (language) {
      await window.locator('button.phone-choice').tap()
      const languages = window.getByRole('group', { name: 'Language' })
      await option(languages, language).tap()
      await expect(languages).toBeHidden()
    }
  } else {
    await window.locator('label.np-choice').filter({ hasText: new RegExp(`^${kind}$`) }).tap()
    if (language) {
      await window.locator('#np-language-row').tap()
      const languages = window.getByRole('radiogroup', { name: 'Language' })
      await languages.locator('label.np-choice').filter({ hasText: new RegExp(`^${language}$`) }).tap()
      await expect(languages).toBeHidden()
    }
  }
  await window.getByRole('button', { name: 'Create' }).tap()
  await openTheDocument(page)
}

/** On a phone, the project's own screen's row for the document last open (§1.4, Part 5). */
export const currentDocumentRow = (page: Page) => page.locator('.phone-project-screen .phone-item.is-current .phone-item__main')

/**
 * From a project just opened, its document's page. On a phone a project opens on its own
 * screen with the document last open marked (§1.4), and that row opens the page; from 600 the
 * page is already there.
 */
export async function openTheDocument(page: Page): Promise<void> {
  if (isPhone(page)) {
    await expect(currentDocumentRow(page)).toBeVisible()
    await currentDocumentRow(page).tap()
  }
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

/**
 * Signed out on a phone: the Library's bar has no account button, and More's first row is
 * "Sign in…" (the phone design's §1.6; `phone-library.spec.ts`). The menu closes again.
 */
export async function expectSignedOutOnPhone(page: Page): Promise<void> {
  const bar = topBarOf(page)
  await expect(page.getByRole('button', { name: 'Open user menu' })).toHaveCount(0)
  await bar.getByRole('button', { name: 'More' }).tap()
  const menu = page.getByRole('menu', { name: 'More' })
  await expect(menu.getByRole('menuitem').first()).toHaveText('Sign in…')
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
}

/** Open the named project from the library, then its document's page (`openTheDocument`). */
export async function openProjectByTouch(page: Page, title: string): Promise<void> {
  await page.locator('.phone-project').filter({ hasText: title }).first().locator('.phone-item__main').tap()
  await openTheDocument(page)
}

/** Is the page at a phone's size (the studio's own test, `useCompactShell`: under 600 wide or
 *  under 480 tall)? */
export function isPhone(page: Page): boolean {
  const size = page.viewportSize()
  return size !== null && (size.width < 600 || size.height < 480)
}

/**
 * A new project from the library's create button, of the first type, back on the library
 * after, renamed to `title`. The rename goes through the row's own menu, as a writer's does.
 */
export async function projectNamed(page: Page, title: string): Promise<void> {
  await newProjectByTouch(page)
  await page.goto('/')
  // The new project still carries the name the studio gave it ("YouTube video — [date]").
  const row = page
    .locator('.phone-project')
    .filter({ has: page.getByRole('button', { name: /^Open YouTube video/ }) })
    .first()
  await row.getByRole('button', { name: /^More actions for/ }).tap()
  await page.getByRole('menuitem', { name: 'Rename…' }).tap()
  const field = page.getByRole('textbox', { name: 'Project name' })
  await expect(field).toBeFocused()
  await field.fill(title)
  await field.press('Enter')
  await expect(page.locator('.phone-project').filter({ hasText: title })).toBeVisible()
}

/** The screen's own top bar: the visible one, never a pushed list's bar left mounted (and
 *  correctly hidden) under the page opened from it (P1B, `a project's own screen`). */
export const topBarOf = (page: Page) => page.locator('.phone-bar:visible').first()
