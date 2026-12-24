import { useEffect } from 'react'

/**
 * THE ROOM ABOVE THE KEYBOARD (ADR 0247 point 5; the phone design's §1.7 and §3.2).
 *
 * A phone's keyboard shrinks only the visual viewport: Safari's always, Chrome's by default
 * since 108 (`mobile-page-journey-2026-09-25.md` §10.1). The layout viewport, and every box
 * sized to `100dvh` in it, keeps its height, so anything standing at the window's foot sits
 * behind the keyboard. While anyone asks for it, this writes the visual viewport's height, its
 * top and the keyboard's height onto the document root, and the phone's parts take them: a
 * sheet stands on the keyboard with its field and its act above it (§3.2), the notice rises
 * above the bar on the keyboard (§3.11), the create button and a docked toolbar stand down
 * while the keyboard is up (§3.6, §3.8), and the page's own frame follows it (PH-2's).
 *
 * It follows the viewport on its `resize` and `scroll` events, the one mechanism the corpus
 * found working in both Safari on iOS and Chrome on Android (`research/mobile-text-editing-
 * and-rtl.md` Q2). A pinch zoom shrinks the visual viewport too, and must not squeeze the app
 * into the zoomed area, so at any zoom but 1 the frame goes back to the window's height.
 *
 * Several parts may ask at once (the page's frame and an open sheet), so the watch is counted:
 * the first asker starts it and the last one to leave ends it, and the values are never
 * cleared from under a part still using them.
 *
 * Precedent: `reference/patterns/the-bar-above-the-keyboard.md`, Placement ("the last row of
 * the app frame, which is sized to the visual viewport"), and `a-sheet-and-its-heights.md`.
 */
export const FRAME_BLOCK = '--visual-frame-block'
export const FRAME_TOP = '--visual-frame-top'
/** The keyboard's height over the window's foot: 0 while it is down. */
export const FRAME_KEYBOARD = '--visual-keyboard'
/**
 * The attribute that says the frame is following the visual viewport, on `<html>`: "keyboard"
 * while a keyboard covers the window's foot (the visual viewport is shorter than the window;
 * Safari and Chrome leave `innerHeight` whole), and empty otherwise.
 */
export const FRAME_ATTRIBUTE = 'data-visual-frame'

/** A keyboard is at least this tall; a smaller gap is the browser's own bars moving. */
export const KEYBOARD_AT_LEAST = 120

let watchers = 0
let stop: (() => void) | null = null

function start(): () => void {
  const viewport = window.visualViewport
  if (!viewport) return () => {}
  const root = document.documentElement
  const clear = () => {
    root.removeAttribute(FRAME_ATTRIBUTE)
    root.style.removeProperty(FRAME_BLOCK)
    root.style.removeProperty(FRAME_TOP)
    root.style.removeProperty(FRAME_KEYBOARD)
  }
  const follow = () => {
    if (Math.abs(viewport.scale - 1) > 0.01) {
      clear()
      return
    }
    const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
    const keyboard = covered >= KEYBOARD_AT_LEAST
    root.style.setProperty(FRAME_BLOCK, `${viewport.height}px`)
    root.style.setProperty(FRAME_TOP, `${viewport.offsetTop}px`)
    root.style.setProperty(FRAME_KEYBOARD, `${keyboard ? covered : 0}px`)
    root.setAttribute(FRAME_ATTRIBUTE, keyboard ? 'keyboard' : '')
  }
  follow()
  viewport.addEventListener('resize', follow)
  viewport.addEventListener('scroll', follow)
  return () => {
    viewport.removeEventListener('resize', follow)
    viewport.removeEventListener('scroll', follow)
    clear()
  }
}

/** Follow the visual viewport while `on`; counted, so any number of parts may ask at once. */
export function useVisualViewportFrame(on: boolean): void {
  useEffect(() => {
    if (!on || typeof window === 'undefined') return
    watchers += 1
    if (watchers === 1) stop = start()
    return () => {
      watchers -= 1
      if (watchers === 0) {
        stop?.()
        stop = null
      }
    }
  }, [on])
}

/** The room kept between the caret's line and the keyboard's top. */
const CARET_ROOM = 16

/**
 * THE LINE BEING WRITTEN STAYS ABOVE THE KEYBOARD, where the page scrolls inside the frame and
 * not the window (a tablet's; ADR 0247 point 8, unit T3; the tablet design's Part 7). There the
 * browser's own pan on focus does not reach the page's scroller, so when the visual viewport
 * changes and the caret is in the page, the scroller moves the least distance that shows the
 * caret's line, as Pages and Word keep it.
 */
export function useCaretAboveKeyboard(on: boolean): void {
  useEffect(() => {
    const viewport = typeof window === 'undefined' ? null : window.visualViewport
    if (!on || !viewport) return
    let frame = 0
    const reveal = () => {
      cancelAnimationFrame(frame)
      // After the frame has taken its new height.
      frame = requestAnimationFrame(() => {
        const selection = document.getSelection()
        const node = selection?.focusNode ?? null
        const element = node instanceof Element ? node : (node?.parentElement ?? null)
        if (!selection || selection.rangeCount === 0 || !element?.closest('.pc-editor')) return
        const caret = selection.getRangeAt(0).getClientRects()[0] ?? element.getBoundingClientRect()
        let scroller: HTMLElement | null = element.parentElement
        while (scroller && !(scroller.scrollHeight > scroller.clientHeight && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) {
          scroller = scroller.parentElement
        }
        if (!scroller) return
        const under = caret.bottom + CARET_ROOM - scroller.getBoundingClientRect().bottom
        if (under > 0) scroller.scrollTop += under
      })
    }
    viewport.addEventListener('resize', reveal)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', reveal)
    }
  }, [on])
}

/** The visual viewport's height now, or the window's where the browser has none. */
export function visualViewportHeight(): number {
  return window.visualViewport?.height ?? window.innerHeight
}
