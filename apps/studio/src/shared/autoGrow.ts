import { useCallback, useEffect, useLayoutEffect, type RefObject } from 'react'

/**
 * Shared auto-grow plumbing for textareas that must always show their full content —
 * no inner scrollbar, the box just grows (ADR 0003: manuscript body, materials notes).
 *
 * Every instance used to install its OWN `ResizeObserver`, its OWN
 * `window.addEventListener('resize', …)`, and its OWN `document.fonts.ready.then(…)`.
 * That's fine for one textarea, but the manuscript can have dozens of sections — 50
 * sections meant 50 window listeners and 50 synchronous reflow cycles on every single
 * window resize. This module keeps ONE shared `ResizeObserver`, ONE `resize` listener,
 * and ONE fonts-ready hook, and fans them out to every registered element instead.
 *
 * `useAutoGrow` is the drop-in replacement for the per-component "fit + observe"
 * effect pair: same refit logic (`height:auto` then `height:scrollHeight`), same
 * triggers (mount, content change, width change, window resize, late font load).
 */

type RefitFn = () => void

/** Every currently-mounted auto-grow textarea, element → its refit function. */
const registry = new Map<HTMLTextAreaElement, RefitFn>()

/** Each element's last observed content-box width, so the shared observer only
 * refits on an actual width change — otherwise setting the height back would feed
 * the observer an endless resize loop. */
const lastWidths = new WeakMap<HTMLTextAreaElement, number>()

function refit(el: HTMLTextAreaElement): void {
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}

let sharedResizeObserver: ResizeObserver | null = null
function getSharedResizeObserver(): ResizeObserver {
  if (!sharedResizeObserver) {
    sharedResizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLTextAreaElement
        const fit = registry.get(el)
        if (!fit) continue
        const width = entry.contentRect.width
        if (width !== lastWidths.get(el)) {
          lastWidths.set(el, width)
          fit()
        }
      }
    })
  }
  return sharedResizeObserver
}

let windowResizeListenerInstalled = false
function ensureWindowResizeListener(): void {
  if (windowResizeListenerInstalled) return
  windowResizeListenerInstalled = true
  window.addEventListener('resize', () => {
    requestAnimationFrame(() => {
      for (const fit of registry.values()) fit()
    })
  })
}

let fontsReadyHookInstalled = false
function ensureFontsReadyHook(): void {
  if (fontsReadyHookInstalled) return
  fontsReadyHookInstalled = true
  void document.fonts.ready.then(() => {
    for (const fit of registry.values()) fit()
  })
}

/**
 * Register a textarea to auto-grow to fit its content. Refits on mount, whenever any
 * value in `deps` changes (typically the textarea's own content), whenever the
 * element's own width changes, on every window resize, and once when webfonts finish
 * loading late (they can reflow text taller). All three triggers run through the one
 * shared observer/listener/hook above instead of installing their own per instance.
 */
export function useAutoGrow(
  ref: RefObject<HTMLTextAreaElement | null>,
  deps: readonly unknown[],
): void {
  const fit = useCallback(() => {
    const el = ref.current
    if (!el) return
    refit(el)
  }, [ref])

  // Grow to fit on mount and on every content change.
  useLayoutEffect(() => {
    fit()
    // `deps` is the caller's own dependency list (the textarea's content) — this
    // hook intentionally re-runs on that, not on `fit`'s identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  // Join the shared registry for this element's lifetime.
  useEffect(() => {
    const el = ref.current
    if (!el) return

    registry.set(el, fit)
    lastWidths.set(el, el.clientWidth)
    const observer = getSharedResizeObserver()
    observer.observe(el)
    ensureWindowResizeListener()
    ensureFontsReadyHook()

    return () => {
      registry.delete(el)
      lastWidths.delete(el)
      observer.unobserve(el)
    }
  }, [ref, fit])
}
