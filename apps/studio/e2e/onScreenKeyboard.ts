/**
 * THE ON-SCREEN KEYBOARD, EMULATED, for the phone's and the tablet's checks (ADR 0247 point 5).
 *
 * Playwright's phones and tablets have no on-screen keyboard. On a phone the keyboard shrinks
 * only the visual viewport: Safari's always, Chrome's by default since 108
 * (`mobile-page-journey-2026-09-25.md` Part 10.1). The window, `innerHeight` and every `100dvh`
 * box keep their size, and the keyboard covers the window's foot. So `withKeyboard` does
 * exactly that and nothing more: while a text field or the page has the focus,
 * `visualViewport.height` reads `KEYBOARD` less and the visual viewport fires `resize`, as it
 * does when a keyboard rises; when the focus leaves, it reads the window's height again and
 * fires `resize`. The layout is left alone, so whatever the studio does not move sits under
 * where the keyboard would be, as on a device. What this cannot show is Safari's own pan of the
 * page on focus and the keyboard's opening animation (device check K1). No source on file gives
 * a keyboard's height (Part 0.2); 336px is the iPhone's portrait keyboard with its predictions
 * row, a developer-observed figure, and each check measures against the keyboard's top rather
 * than the figure.
 */
import type { Page } from '@playwright/test'

/** The keyboard's height in these checks (the head comment). */
export const KEYBOARD = 336

/** The keyboard rises while a text field or the page has the focus (the head comment). */
export async function withKeyboard(page: Page, height = KEYBOARD): Promise<void> {
  await page.addInitScript((keyboard: number) => {
    const viewport = window.visualViewport
    if (!viewport) return
    // The engine's own reading, from the prototype, with the keyboard taken off it.
    const engine = Object.getPrototypeOf(viewport) as object
    let up = false
    Object.defineProperty(viewport, 'height', {
      configurable: true,
      get: () => (Reflect.get(engine, 'height', viewport) as number) - (up ? keyboard : 0),
    })
    const typesText = (element: Element | null) =>
      element instanceof HTMLElement &&
      element.isConnected &&
      (element.isContentEditable ||
        element instanceof HTMLTextAreaElement ||
        (element instanceof HTMLInputElement && ['text', 'search', 'email', 'url', 'tel', 'password', 'number'].includes(element.type)))
    const follow = () => {
      const next = typesText(document.activeElement)
      if (next === up) return
      up = next
      viewport.dispatchEvent(new Event('resize'))
    }
    document.addEventListener('focusin', follow, true)
    document.addEventListener('focusout', () => setTimeout(follow, 0), true)
    // A focused field taken out of the page fires no focusout in WebKit: the keyboard goes
    // with it on a device, so the check is also made as the page changes.
    new MutationObserver(() => follow()).observe(document, { childList: true, subtree: true })
    // WebKit settles the focus of a removed field only later, so the check is also made on a
    // short beat.
    setInterval(follow, 100)
  }, height)
}

/** Where the keyboard's top edge is: the visual viewport's foot. */
export const keyboardTop = (page: Page) =>
  page.evaluate(() => (window.visualViewport ? window.visualViewport.offsetTop + window.visualViewport.height : window.innerHeight))
