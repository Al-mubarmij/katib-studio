import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * The crash-restore banner's LAYOUT CONTRACT (C-021, F2 wave 2).
 *
 * The banner used to sit in normal flow between the project bar and `.ed-body`, so its
 * mount/unmount was a real layout shift of everything below it — a production Save-click
 * landed on Duplicate during exactly that shift. jsdom has no layout engine, so a
 * rendered assertion cannot see the difference between "in flow" and "overlay"; what CAN
 * be pinned is the declaration the layout rests on — `position` — so this reads the
 * stylesheet itself, the same idiom `projectTreeLayout.test.ts` and `typeSystem.test.ts`
 * use for the same reason.
 *
 * The rule this guards: appearing chrome never displaces content under the pointer.
 */
const CSS = readFileSync(resolve(process.cwd(), 'src/pages/editor/editor.css'), 'utf8')
  // Comments carry the reasoning and would otherwise match as declarations.
  .replace(/\/\*[\s\S]*?\*\//g, '')

/** Every declaration under one exact selector, merged in source order. */
function declarationsFor(selector: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [, selectors = '', body = ''] of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(',').some((one) => one.trim() === selector)) continue
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon === -1) continue
      out[declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
    }
  }
  return out
}

describe('the crash-restore banner: out of flow, so it never displaces content (C-021)', () => {
  it('takes the banner OUT of flow — an overlay, not a row that pushes the body down', () => {
    const banner = declarationsFor('.ed-banner')
    expect(['absolute', 'fixed']).toContain(banner.position)
  })

  it('anchors that overlay to its own root, so "absolute" resolves where the eye expects', () => {
    expect(declarationsFor('.ed-root').position).toBe('relative')
  })

  it('pins it below the project bar rather than at the true top of the window', () => {
    const banner = declarationsFor('.ed-banner')
    expect(banner['inset-block-start']).toBe('var(--w-topbar-height)')
  })

  it('spans the content width and sits on the banner depth token, above ordinary chrome', () => {
    const banner = declarationsFor('.ed-banner')
    expect(banner['inset-inline']).toBe('0')
    expect(banner['z-index']).toBe('var(--w-z-banner)')
  })
})
