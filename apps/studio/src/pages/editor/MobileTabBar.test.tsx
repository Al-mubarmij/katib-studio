import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MobileTabBar } from './MobileTabBar'

/**
 * The mobile bottom nav (ADR 0110 Phase 3). Two things must hold: it is a NAVIGATION landmark
 * marking its current destination with aria-current — NOT a `role="tab"` tablist (which
 * `patterns.test.ts` also forbids app-wide, but a positive test here states the intent) — and
 * the single-surface shell CSS is present so a phone shows one area at a time.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const HERE = dirname(fileURLToPath(import.meta.url))
const read = (name: string) => readFileSync(resolve(HERE, name), 'utf8')

describe('MobileTabBar — a navigation landmark, not a tab strip', () => {
  it('is a <nav> of four buttons with aria-current on the active area, and no role="tab"', () => {
    const markup = renderToStaticMarkup(<MobileTabBar active="navigator" onSelect={() => undefined} />)
    const host = document.createElement('div')
    host.innerHTML = markup
    expect(host.querySelector('nav')).not.toBeNull()
    expect(host.querySelector('[role="tab"]')).toBeNull()
    expect(host.querySelector('[role="tablist"]')).toBeNull()
    const buttons = [...host.querySelectorAll('button')]
    expect(buttons.map((b) => b.textContent)).toEqual(['Write', 'Navigator', 'Inspector', 'Shelf'])
    const current = host.querySelectorAll('[aria-current="page"]')
    expect(current.length).toBe(1)
    expect(current[0]?.textContent).toBe('Navigator')
  })

  it('calls onSelect with the tapped area', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    const onSelect = vi.fn()
    act(() => {
      root?.render(<MobileTabBar active="stage" onSelect={onSelect} />)
    })
    const shelf = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Shelf')!
    act(() => shelf.click())
    expect(onSelect).toHaveBeenCalledWith('shelf')
  })
})

describe('the single-surface shell CSS (ADR 0110 Phase 3)', () => {
  const EDITOR_CSS = read('editor.css')
  const BAR_CSS = read('mobileTabBar.css')

  /** The brace-matched body of the first `@media` block whose prelude starts with `prelude`. */
  function mediaBlock(css: string, prelude: string): string {
    const start = css.indexOf(prelude)
    if (start < 0) return ''
    const open = css.indexOf('{', start)
    let depth = 0
    for (let i = open; i < css.length; i++) {
      if (css[i] === '{') depth++
      else if (css[i] === '}') {
        depth--
        if (depth === 0) return css.slice(open, i + 1)
      }
    }
    return ''
  }

  it('drops the desktop grid for one filling column at compact width', () => {
    const block = mediaBlock(EDITOR_CSS, '@media (max-width: 37.5rem)')
    expect(block).toMatch(/\.ed-body\s*\{[^}]*display:\s*flex/)
  })

  it('hides the stage when another area is the active surface', () => {
    const block = mediaBlock(EDITOR_CSS, '@media (max-width: 37.5rem)')
    expect(block).toContain(":not([data-mobile-area='stage']) .ed-centre")
    expect(block).toMatch(/display:\s*none/)
  })

  it('hides the clipping status bar on a phone (the bottom nav takes its job)', () => {
    const block = mediaBlock(EDITOR_CSS, '@media (max-width: 37.5rem)')
    expect(block).toMatch(/\.ed-statusbar\s*\{\s*display:\s*none/)
  })

  it('lets the top-bar title truncate instead of running off the edge (Phase 5)', () => {
    const block = mediaBlock(EDITOR_CSS, '@media (max-width: 37.5rem)')
    expect(block).toMatch(/\.ed-project-name\s*\{[^}]*flex:\s*1/)
    // the desktop-only promise strip stands down so the name + controls fit
    expect(block).toContain('.promise-strip')
  })

  it('fixes the bottom nav to the foot of the viewport, clear of the home indicator', () => {
    expect(BAR_CSS).toMatch(/\.mobile-tabbar\s*\{[\s\S]*position:\s*fixed/)
    expect(BAR_CSS).toContain('env(safe-area-inset-bottom)')
    expect(BAR_CSS).toMatch(/min-block-size:\s*var\(--w-touch-target\)/)
  })
})
