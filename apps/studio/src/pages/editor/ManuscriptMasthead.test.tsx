/**
 * THE KEYWORDS PICKER'S STATED COUNT (register row 56; ADR 0079 addendum).
 *
 * While a keyword is being read on its own, the filter's reach is a STATED FACT beside
 * the control — "N of M sections" — never something to infer from squinting at the
 * dimmed page. Excel's AutoFilter is the precedent the research names as the clearest
 * in its whole pass ("6 of 9 records found": both shown and total, stated), and the
 * wording is the studio's own shown-of-total shape (`CoverageView`, `CraftTab`).
 * The dim itself is the long-shipped solo-lane mechanism and is proven where it lives
 * (`canvas.dom.test.ts`); this file covers the count.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ManuscriptMasthead, soloSectionCounts } from './ManuscriptMasthead'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(solo: string | null, counts: { matching: number; total: number } | null) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root!.render(
      <ManuscriptMasthead
        threads={['Chernobyl', 'RBMK']}
        solo={solo}
        counts={counts ?? undefined}
        onSoloChange={() => {}}
      />,
    )
  })
}

describe('the stated count (row 56)', () => {
  it('states the filter’s reach while a keyword is solo’d — shown of total, Excel’s shape', () => {
    mount('Chernobyl', { matching: 3, total: 9 })
    expect(host!.textContent).toContain('3 of 9 sections')
  })

  it('states nothing while every lane is open — there is no filter to describe', () => {
    mount(null, { matching: 9, total: 9 })
    expect(host!.textContent).not.toContain('of 9 sections')
  })

  it('speaks the singular when one section carries the keyword’s whole story', () => {
    mount('RBMK', { matching: 1, total: 9 })
    expect(host!.textContent).toContain('1 of 9 sections')
  })
})

describe('soloSectionCounts — the arithmetic the canvas feeds the masthead', () => {
  const SECTIONS = [
    { threads: ['Chernobyl'] },
    { threads: ['Chernobyl', 'RBMK'] },
    { threads: undefined },
    {},
  ]

  it('counts the sections carrying the solo’d keyword, over all sections', () => {
    expect(soloSectionCounts(SECTIONS, 'Chernobyl')).toEqual({ matching: 2, total: 4 })
    expect(soloSectionCounts(SECTIONS, 'RBMK')).toEqual({ matching: 1, total: 4 })
  })

  it('answers null with no keyword solo’d — nothing is filtered', () => {
    expect(soloSectionCounts(SECTIONS, null)).toBeNull()
  })
})
