/**
 * AN OPEN PAGE STAYS THE SAME AS THE WRITER'S (ADR 0258 points 3 and 14): the sheet to post from and the
 * posts to approve ask the server, while they are looked at, what others pressed and whether there are
 * newer words, and take those in at their own address.
 *
 * WORDS NEVER CHANGE UNDER A PRESS. What the writer has changed goes in once the finger is up and the
 * moment after it has passed, and never while the page says it is busy. The page stays where it was: what
 * the reader is at stands at the same height after as before.
 *
 * Each function here holds everything it uses, since the file in Hand off carries them as text
 * (`postingSheetPage.ts`). No string is read as markup but the server's own page, by the browser's own
 * reader, which runs nothing in it (ADR 0254).
 */
import type { ShownAnswer } from './handoffPage'

/** The server, where there is one. Null is no answer. */
export interface SheetServer {
  read: () => Promise<{ answers: readonly ShownAnswer[]; writtenAt: string | null } | 'ended' | null>
  /** The page as it is now, with when it was written on its body. */
  page: () => Promise<Document | null>
}

/** "14 March, 09:20", in the sheet's own time, language and numerals; `alone`, the day alone. */
export function momentOnSheet(iso: string, zone: string, language: string, numerals: string, alone = false): string {
  const at = new Date(iso)
  const arabic = language.split('-')[0] === 'ar'
  const write = (parts: Intl.DateTimeFormatOptions) => {
    const base: Intl.DateTimeFormatOptions = { ...parts, calendar: 'gregory', numberingSystem: numerals }
    const locale = language === 'en' ? 'en-GB' : language
    try {
      return at.toLocaleString(locale, { ...base, timeZone: zone })
    } catch {
      return at.toLocaleString(locale, base)
    }
  }
  const day = write({ day: 'numeric', month: 'long' })
  return alone ? day : `${day}${arabic ? '، ' : ', '}${write({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}`
}

/** Copies the words exactly as they stand; where the browser refuses, they are left selected and it says no. */
export async function copyOnSheet(from: HTMLElement): Promise<boolean> {
  const text = from.textContent ?? ''
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    let done = false
    const range = document.createRange()
    range.selectNodeContents(from)
    const selection = getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
    const put = (event: ClipboardEvent) => {
      if (!event.clipboardData) return
      event.clipboardData.setData('text/plain', text)
      event.preventDefault()
      done = true
    }
    document.addEventListener('copy', put, true)
    try {
      done = document.execCommand('copy') && done
    } catch {
      done = false
    }
    document.removeEventListener('copy', put, true)
    if (done) selection?.removeAllRanges()
    return done
  }
}

/** What a page lends: how it says what waits, what it does with what came, and what on it can be stood at. */
export interface FollowedPage {
  /** Says whatever waits on this phone. */
  send: () => Promise<void>
  heard: (answers: readonly ShownAnswer[]) => void
  ended: () => void
  /** The newer page in the place of this one. */
  swap: (next: Document) => void
  draw: () => void
  /** The pieces a reader can be at, and a name for each that the newer page has too. */
  marked: () => HTMLElement[]
  nameOf: (piece: HTMLElement) => string
  /** Nothing may change yet. */
  busy?: () => boolean
}

export interface Following {
  /** When the words that show were written. */
  written: () => string
  /** Asks the server, no sooner than `after` the last time. */
  ask: (after: number) => Promise<void>
  /** Nothing on the page moves for so long. */
  hold: (ms: number) => void
}

export function followSheet(host: SheetServer | null, page: FollowedPage): Following {
  const AGAIN = 60_000
  let written = document.body.dataset.written ?? ''
  /** Until when nothing on the page may move. */
  let still = 0
  let touched: Node | null = null
  let askedAt = 0
  let asking = false
  let over = false

  const keyOf = (one: Element) => (one as HTMLElement).dataset.key ?? one.getAttribute('href')
  const change = (next: Document) => {
    if (!next.querySelector('main')) return
    const focused = document.activeElement ? keyOf(document.activeElement) : null
    // What the reader is at: what was pressed last, the first that begins on the screen, or the one that fills it.
    const topOf = (one: HTMLElement) => one.getBoundingClientRect().top
    const begun = page.marked().filter((one) => topOf(one) >= 0 && topOf(one) < innerHeight)
    const place = begun.find((one) => touched && one.contains(touched)) ?? begun[0] ?? page.marked().find((one) => one.getBoundingClientRect().bottom > 0)
    const [name, top] = place ? [page.nameOf(place), topOf(place)] : ['', 0]
    written = next.body.dataset.written ?? written
    page.swap(next)
    const same = page.marked().find((one) => page.nameOf(one) === name)
    if (same && scrollY > 0) scrollBy(0, topOf(same) - top)
    if (focused) [...document.querySelectorAll<HTMLElement>('[data-key], a[href]')].find((one) => keyOf(one) === focused)?.focus({ preventScroll: true })
  }

  const ask = async (after: number) => {
    if (!host || over || asking || document.visibilityState !== 'visible' || Date.now() - askedAt < after) return
    asking = true
    askedAt = Date.now()
    try {
      await page.send()
      const answer = await host.read().catch(() => null)
      if (answer === 'ended') {
        over = true
        page.ended()
      } else if (answer) {
        page.heard(answer.answers)
        const next = answer.writtenAt !== null && answer.writtenAt !== written ? await host.page().catch(() => null) : null
        if (next) {
          page.draw()
          while (Date.now() < still || page.busy?.()) await new Promise((wait) => setTimeout(wait, 100))
          change(next)
        }
      }
    } finally {
      asking = false
      page.draw()
    }
  }

  const down = ({ target }: Event) => {
    still = Infinity
    touched = target instanceof Node ? target : null
  }
  const up = () => (still = Date.now() + 600)
  addEventListener('pointerdown', down, true)
  for (const kind of ['pointerup', 'pointercancel']) addEventListener(kind, up, true)
  // The page left with a finger down. Not captured: a press that moves the focus is a blur inside the page.
  addEventListener('blur', up)
  addEventListener('keydown', (event) => (event.key === 'Enter' || event.key === ' ') && down(event), true)
  addEventListener('keyup', up, true)
  if (host) {
    setInterval(() => void ask(AGAIN), AGAIN / 4)
    document.addEventListener('visibilitychange', () => void ask(0))
    addEventListener('online', () => void ask(0))
    addEventListener('pageshow', ({ persisted }) => void (persisted && ask(0)))
  }
  return { written: () => written, ask, hold: (ms) => (still = Math.max(still, Date.now() + ms)) }
}
