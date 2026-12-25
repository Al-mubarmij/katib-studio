/**
 * EVERY SURFACE, EVERY CONTROL, PRESSED BY SOMEONE WHO MAY NOT CHANGE THE PROJECT (ADR 0236 §1.8).
 * `roles.spec.ts` and `phone-roles.spec.ts` walk a project with this as a viewer and as a
 * commenter: it takes each control a surface shows, passes the greyed ones, presses or types in
 * every other, and goes into each screen, menu and window one opens.
 *
 * What gives a control away is the studio's own word. A change a role may not make is refused
 * where every change is made (`StudioProvider`'s refusal), and the notice that says so comes up;
 * a control that was not greyed and brought it up let the person try.
 *
 * What it cannot see is written where it is used, in the two specs.
 *
 * Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'

export interface Seen {
  surface: string
  control: string
}

export interface Walk {
  /** Not greyed, and the studio refused what it did. */
  leaks: Seen[]
  /** Greyed for the role, with its reason reachable. */
  greyed: Seen[]
  /** Greyed for the role with no reason a screen reader can reach. */
  silent: Seen[]
  /** Greyed for a reason of its own. */
  off: Seen[]
  /** On the first look, and gone by its turn, or under something a press would land on instead. */
  gone: Seen[]
  /** Pressed or typed in, and nothing refused; or left alone, since it leaves (`skip`). */
  open: Seen[]
  /** Pressed, and the screen did not move: read by a person, since a button may be quiet by right. */
  idle: Seen[]
  surfaces: string[]
  /** Come to a second time, by another way, and not walked again. */
  twice: string[]
}

interface Control {
  key: string
  /** What it opens or shuts under it is open, or null. */
  expanded: string | null
  field: boolean
  select: boolean
  /** Greyed for the role, off for its own reason, or neither. */
  state: 'limited' | 'silent' | 'off' | 'open'
}

interface Screen {
  /** The menu or window on top, or the surface itself. */
  layer: string
  controls: Control[]
}

/** What a refused change says, whoever it is refused (`features/sharing/roleLimits.ts`). */
export const REFUSED = /^You can (view this project but not|comment on this project but not|change only your own comments)/

export interface WalkOptions {
  /** The sentence a refused change brings up. */
  sentence: RegExp
  /** Where the surface's own controls stand. */
  root: string
  touch?: boolean
  /** How many screens, menus and windows deep to go. */
  depth?: number
  /** One step back to where the walk was, tried before the surface is opened again. */
  back?: () => Promise<void>
  /** What a surface keeps open from the last visit and draws over its own list, put away. */
  uncover?: () => Promise<void>
  /** Controls to leave alone: they leave the project or the browser. */
  skip?: RegExp
}

/** What is on the screen now, each control named so that it can be found again. */
function look(page: Page, root: string): Promise<Screen> {
  return page.evaluate((rootSelector) => {
    const shown = (element: Element) => {
      if (!element.checkVisibility({ visibilityProperty: true })) return false
      const box = element.getBoundingClientRect()
      return box.width > 0 && box.height > 0 && element.closest('[inert]') === null
    }
    const layers = [...document.querySelectorAll('[role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"]')].filter(
      (layer) => shown(layer) && layer.querySelector('button, input, [role^="menuitem"], [role="option"]') !== null,
    )
    // The last one opened stands on top; one inside another is that other's part.
    const top = layers.filter((layer) => !layers.some((other) => other !== layer && other.contains(layer))).at(-1)
    // The title alone: the role under it ("View only") comes in later, and is no other screen.
    const heading = [...document.querySelectorAll('.phone-bar h1')].filter(shown).at(-1)
    const title = (heading?.querySelector('.phone-bar__title-line') ?? heading)?.textContent ?? ''
    const roots = top ? [top] : [...document.querySelectorAll(rootSelector)]
    const found = new Set<Element>()
    for (const each of roots)
      for (const element of each.querySelectorAll(
        'button, summary, input, textarea, select, [role="button"], [role^="menuitem"], [role="option"], [role="treeitem"], [contenteditable]:not([contenteditable="false"])',
      ))
        found.add(element)
    const count = new Map<string, number>()
    const controls: Control[] = []
    // A name given on an earlier look can stand on something hidden since, which a press would wait for.
    for (const named of document.querySelectorAll('[data-walk]')) named.removeAttribute('data-walk')
    for (const element of found) {
      const label = (element as HTMLInputElement).labels?.[0]
      // A radio or a tick box drawn by its label is there when the label is.
      if (!shown(element) && !(label && shown(label))) continue
      const name = (
        element.getAttribute('aria-label') ||
        (element.getAttribute('aria-labelledby') && document.getElementById(element.getAttribute('aria-labelledby')!)?.textContent) ||
        label?.textContent ||
        element.getAttribute('placeholder') ||
        element.textContent ||
        element.className.toString()
      )
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 90)
      const role = element.getAttribute('role') ?? (element instanceof HTMLInputElement ? element.type : element.tagName.toLowerCase())
      const base = `${role} “${name}”`
      const nth = (count.get(base) ?? 0) + 1
      count.set(base, nth)
      element.setAttribute('data-walk', nth === 1 ? base : `${base} ${nth}`)
      const limited = element.hasAttribute('data-limited')
      const says = (element.getAttribute('aria-describedby') ?? '').split(' ').some((id) => (document.getElementById(id)?.textContent ?? '') !== '')
      const aria = element.getAttribute('aria-disabled') === 'true'
      const native = (element as HTMLButtonElement).disabled === true
      controls.push({
        key: element.getAttribute('data-walk')!,
        field:
          element instanceof HTMLTextAreaElement ||
          (element as HTMLElement).isContentEditable ||
          (element instanceof HTMLInputElement && !['checkbox', 'radio', 'range', 'file', 'button', 'submit'].includes(element.type)),
        select: element instanceof HTMLSelectElement,
        expanded: element.getAttribute('aria-expanded'),
        state: limited ? (says ? 'limited' : 'silent') : aria || native ? 'off' : 'open',
      })
    }
    return { layer: top ? `${top.getAttribute('role')} ${top.getAttribute('aria-label') ?? top.getAttribute('aria-labelledby') ?? ''}` : title, controls }
  }, root)
}

/** The control again, where a count in its name has come in or changed since, or its tick has. */
function again(screen: Screen, key: string): Control | undefined {
  const plain = (name: string) => name.replace(/\d+(?=”)/, '').replace('“✓', '“')
  return screen.controls.find((each) => each.key === key) ?? screen.controls.find((each) => plain(each.key) === plain(key))
}

const signature = (screen: Screen) => `${screen.layer}\n${screen.controls.map(({ key }) => key.replace(/\d+(?=”)/, '')).join('\n')}`

/** Whether the studio said the sentence. The notice is put away, so the next control's is its own. */
async function refused(page: Page, sentence: RegExp, wait: number): Promise<boolean> {
  const notice = page.locator('.toast').filter({ has: page.locator('.toast__text', { hasText: sentence }) })
  const until = Date.now() + wait
  do {
    if ((await notice.count()) > 0) {
      await notice.getByRole('button', { name: 'Dismiss' }).evaluate((button) => (button as HTMLButtonElement).click()).catch(() => undefined)
      await expect(notice).toHaveCount(0)
      return true
    }
    await page.waitForTimeout(30)
  } while (Date.now() < until)
  return false
}

const fetching = new WeakMap<Page, Set<unknown>>()

/** What a press fetches is in, and the screen it brings has stopped moving. */
export async function settled(page: Page, root: string): Promise<Screen> {
  let coming = fetching.get(page)
  if (!coming) {
    const requests = new Set<unknown>()
    fetching.set(page, (coming = requests))
    page.on('request', (request) => ['script', 'stylesheet', 'fetch', 'xhr'].includes(request.resourceType()) && requests.add(request))
    page.on('requestfinished', (request) => requests.delete(request))
    page.on('requestfailed', (request) => requests.delete(request))
  }
  const until = Date.now() + 3000
  let last = await look(page, root)
  while (Date.now() < until) {
    await page.waitForTimeout(80)
    const now = await look(page, root)
    // A phone's screen on its way in has nothing on it for a moment.
    const empty = now.controls.length === 0 && Date.now() < until - 2000
    if (!empty && coming.size === 0 && signature(now) === signature(last)) return now
    last = now
  }
  // One that never ends is not waited for again.
  coming.clear()
  return last
}

/**
 * A surface just opened, once it has stopped changing. A part fetched on the press is in before it is
 * drawn, and between the two the surface holds still with nothing of its own on it.
 */
export async function arrived(page: Page, root: string): Promise<Screen> {
  const until = Date.now() + 6000
  let last = await settled(page, root)
  while (Date.now() < until) {
    await page.waitForTimeout(500)
    const now = await settled(page, root)
    if (signature(now) === signature(last)) return now
    last = now
  }
  return last
}

/**
 * A surface opened again, once the control the walk came back for is on it. Its parts come in one
 * after another and it holds still between them, so one look too early would take a card that is on
 * its way for one that is gone, and walk nothing in it.
 */
async function withControl(page: Page, { root, uncover }: WalkOptions, key: string): Promise<Control | undefined> {
  const until = Date.now() + 5000
  for (;;) {
    const control = again(await settled(page, root), key)
    if (control || Date.now() > until) return control
    await uncover?.()
    await page.waitForTimeout(100)
  }
}

/** The controls of `expected` that a surface just opened never comes to have. */
export async function neverThere(page: Page, root: string, expected: readonly string[]): Promise<string[]> {
  const until = Date.now() + 5000
  for (;;) {
    const now = new Set((await settled(page, root)).controls.map(({ key }) => key))
    const missing = expected.filter((key) => !now.has(key))
    if (missing.length === 0 || Date.now() > until) return missing
    await page.waitForTimeout(100)
  }
}

/** Press it, type in it, or choose in it, the way a person's hand or keys do. */
async function operate(page: Page, control: Control, touch: boolean): Promise<void> {
  const target = page.locator(`[data-walk=${JSON.stringify(control.key)}]`).first()
  if (control.select) {
    const values = await target.locator('option').evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value))
    const now = await target.inputValue()
    const other = values.find((value) => value !== now)
    if (other !== undefined) await target.selectOption(other, { timeout: 2000 })
    return
  }
  if (control.field) {
    await target.focus({ timeout: 2000 })
    const type = await target.getAttribute('type')
    if (type?.startsWith('datetime')) await target.fill('2027-01-02T10:00', { timeout: 2000 })
    else await page.keyboard.type(type === 'number' ? '7' : 'x')
    await page.keyboard.press('Enter')
    await target.evaluate((element) => (element as HTMLElement).blur()).catch(() => undefined)
    return
  }
  const hidden = await target.evaluate((element) => element.getBoundingClientRect().width < 4)
  if (hidden) await target.evaluate((element) => (element as HTMLInputElement).labels?.[0]?.click())
  // Where the press lands is checked: a greyed control beside it says the same sentence.
  else if (touch) await target.tap({ timeout: 2000 })
  else await target.click({ timeout: 2000 })
  // A press that opens a field to write in is only half the act.
  const opened = await page.evaluate(() => {
    const on = document.activeElement
    return (
      (on instanceof HTMLTextAreaElement || (on instanceof HTMLInputElement && ['text', 'search', 'url', 'number'].includes(on.type))) && !on.readOnly && on.getAttribute('data-walk') === null
    )
  })
  if (opened) {
    await page.keyboard.type('x')
    await page.keyboard.press('Enter')
  }
}

export function newWalk(): Walk {
  return { leaks: [], greyed: [], silent: [], off: [], gone: [], open: [], idle: [], surfaces: [], twice: [] }
}

/** Walk one surface, and every screen, menu and window it opens. `open` brings it up from anywhere. */
export async function walkSurface(page: Page, walk: Walk, name: string, open: () => Promise<void>, options: WalkOptions, seen = new Set<string>(), known: ReadonlySet<string> = new Set()): Promise<void> {
  const { sentence, root, touch = false, depth = 2, skip, back } = options
  await open()
  if (await refused(page, sentence, 150)) walk.leaks.push({ surface: name, control: 'only by opening it' })
  const first = await arrived(page, root)
  const sign = signature(first)
  if (seen.has(sign)) {
    walk.twice.push(name)
    return
  }
  seen.add(sign)
  walk.surfaces.push(name)
  const inside: { name: string; key: string; known: ReadonlySet<string> }[] = []
  const here = new Set([...known, ...first.controls.map(({ key }) => key)])
  for (const { key, state } of first.controls) {
    if (known.has(key)) continue
    const at = { surface: name, control: key }
    if (state !== 'open') {
      ;(state === 'limited' ? walk.greyed : state === 'silent' ? walk.silent : walk.off).push(at)
      continue
    }
    if (skip?.test(key)) {
      walk.open.push(at)
      continue
    }
    const now = await look(page, root)
    let control = again(now, key)
    if (signature(now) !== sign) {
      // Back the way a person goes back, and from the start when that is not the way.
      await page.keyboard.press('Escape')
      await back?.()
      const stepped = await settled(page, root)
      control = again(stepped, key)
      if (signature(stepped) !== sign) {
        await open()
        control = await withControl(page, options, key)
      }
    }
    if (!control) {
      walk.gone.push(at)
      continue
    }
    if (control.state !== 'open') {
      // What the walk pressed before it turned it off: Make the folder, with every item unticked.
      walk.gone.push({ surface: name, control: `${key} (off by its turn)` })
      continue
    }
    await refused(page, sentence, 0)
    await page.evaluate(() => {
      const watched = window as unknown as { __moved?: boolean; __watch?: MutationObserver }
      watched.__watch?.disconnect()
      watched.__moved = false
      watched.__watch = new MutationObserver((records) => {
        if (records.some((record) => record.attributeName !== 'data-walk')) watched.__moved = true
      })
      watched.__watch.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true })
    })
    try {
      await operate(page, control, touch)
    } catch (error) {
      walk.gone.push({ surface: name, control: `${key} (not reached: ${String(error).split('\n')[0]!.slice(0, 80)})` })
      continue
    }
    if (await refused(page, sentence, 180)) {
      walk.leaks.push(at)
      continue
    }
    walk.open.push(at)
    if (!control.field && (await page.evaluate(() => (window as unknown as { __moved?: boolean }).__moved === false).catch(() => false))) walk.idle.push(at)
    // A branch or a card shut by its press is opened again, so that what stands in it is reached.
    if (control.expanded === 'true') {
      const shut = (await look(page, root)).controls.find((each) => each.key === key)
      if (shut?.expanded === 'false') await operate(page, shut, touch).catch(() => undefined)
    }
    if (depth > 0 && !control.field && !control.select) {
      const after = await settled(page, root)
      const elsewhere = after.layer !== first.layer
      // Another screen, menu or window is walked whole; what a press shows in place, by itself.
      const fresh = elsewhere ? after.controls.length > 0 : after.controls.some((each) => !here.has(each.key))
      if (fresh && !seen.has(signature(after))) inside.push({ name: `${name} › ${key}`, key, known: elsewhere ? new Set() : new Set(here) })
      if (!elsewhere) for (const each of after.controls) here.add(each.key)
    }
  }
  for (const each of inside) {
    let lost = false
    await walkSurface(
      page,
      walk,
      each.name,
      async () => {
        await open()
        const control = await withControl(page, options, each.key)
        if (control) await operate(page, control, touch).catch(() => undefined)
        else if (!lost) walk.gone.push({ surface: each.name, control: 'its own way in' })
        lost ||= !control
      },
      { ...options, depth: depth - 1 },
      seen,
      each.known,
    )
  }
}
