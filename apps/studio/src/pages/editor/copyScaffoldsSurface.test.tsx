/**
 * THE COPY SCAFFOLDS IN THE DRAWER (ADR 0192) — the surface.
 *
 * The catalogue, its credits and the rule that says which sheet suits which rung are
 * proven where they live, in `@katib/core`'s `copyScaffolds.test.ts`, and the two seams
 * are proven in `app/readerAwareness.test.ts`. This file covers only what is invisible
 * unless something renders: that the picker draws the rows its project type declares
 * and nobody else's, that a chosen rung moves a sheet to the front WITHOUT dropping
 * any of the others, and that the rung's line appears with its source under it.
 *
 * It follows `craftQuestions.test.tsx`'s shape — the sub-components are exported and
 * rendered directly, rather than driving the whole editor to reach a drawer three
 * clicks in.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { COPY_SCAFFOLDS } from '@katib/core/copyScaffolds'
import { craftProfileFor } from '@katib/packs'
import { LadderNote, TemplatePicker, methodRows } from './CraftTab'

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

function mount(node: React.ReactNode) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root!.render(node))
  return host
}

const copyIds = craftProfileFor('craft.copy-structure')?.methodIds ?? []
const storyIds = craftProfileFor('craft.story-structure')?.methodIds ?? []

describe('the rows a project type declares', () => {
  it('draws the copy structures for a campaign and the story ones for a video', () => {
    expect(methodRows(copyIds, {}).map((row) => row.id)).toEqual([...copyIds])
    expect(methodRows(storyIds, {}).map((row) => row.id)).toEqual([...storyIds])
    // No row from the other catalogue leaks into either.
    expect(methodRows(copyIds, {}).every((row) => row.scaffold !== null)).toBe(true)
    expect(methodRows(storyIds, {}).every((row) => row.scaffold === null)).toBe(true)
  })

  it('skips an id no catalogue has rather than drawing a row that opens onto nothing', () => {
    const rows = methodRows(['problem-agitate-solve', 'a-method-from-a-later-build'], {})
    expect(rows.map((row) => row.id)).toEqual(['problem-agitate-solve'])
  })

  it('shows every method it was handed, with its plain name and its credit', () => {
    const el = mount(<TemplatePicker rows={methodRows(copyIds, {})} choice={{}} onOpen={() => {}} />)
    // The picker's rows, plus the constraint rack — a fourth row the picker draws for
    // every project because a constraint is a way of working over ANY piece of writing,
    // not a method a production kind declares (ADR 0187).
    expect(el.querySelectorAll('.ed-craft-pick')).toHaveLength(copyIds.length + 1)
    for (const scaffold of COPY_SCAFFOLDS) {
      expect(el.textContent).toContain(scaffold.name)
      expect(el.textContent).toContain(scaffold.attribution)
    }
  })

  it('opens the method that was clicked', () => {
    let opened: string | null = null
    const el = mount(
      <TemplatePicker rows={methodRows(copyIds, {})} choice={{}} onOpen={(id) => (opened = id)} />,
    )
    act(() => el.querySelector<HTMLButtonElement>('.ed-craft-pick')?.click())
    expect(opened).toBe(copyIds[0])
  })
})

describe('the two rungs from the brief', () => {
  it('brings the sheet the source claims to the front and KEEPS every other one', () => {
    const before = methodRows(copyIds, {}).map((row) => row.id)
    const after = methodRows(copyIds, { awareness: 'problem-aware' }).map((row) => row.id)
    expect(after[0]).toBe('problem-agitate-solve')
    // Nothing is hidden and nothing is added: the same set, reordered.
    expect([...after].sort()).toEqual([...before].sort())
    // And the ones left behind keep the published order among themselves.
    expect(after.slice(1)).toEqual(before.filter((id) => id !== 'problem-agitate-solve'))
  })

  it('leaves the order alone for a rung nothing is claimed for, and for no choice at all', () => {
    const published = methodRows(copyIds, {}).map((row) => row.id)
    expect(methodRows(copyIds, { awareness: 'most-aware' }).map((row) => row.id)).toEqual(published)
    expect(
      methodRows(copyIds, { awareness: 'a-rung-from-a-later-build' }).map((row) => row.id),
    ).toEqual(published)
  })

  it('reads both rungs at once', () => {
    const rows = methodRows(copyIds, {
      awareness: 'product-aware',
      sophistication: 'plain-claim',
    }).map((row) => row.id)
    expect(rows.slice(0, 2).sort()).toEqual(
      ['features-advantages-benefits', 'proposition-conditions'].sort(),
    )
  })

  it('prints what the copy must do, with its source under it — and nothing when nothing is chosen', () => {
    expect(mount(<LadderNote choice={{}} />).textContent).toBe('')
    const el = mount(<LadderNote choice={{ awareness: 'problem-aware' }} />)
    expect(el.textContent).toContain('naming the problem')
    // The credit is a caption under the line, never part of it, and it keeps saying the
    // book itself was not in hand.
    expect(el.querySelector('.ed-craft-ladder-basis')?.textContent).toContain('Schwartz')
    expect(el.querySelector('.ed-craft-ladder-move')?.textContent).not.toContain('Schwartz')
  })

  it('says nothing about the WRITING — the rung line is the only thing a choice produces', () => {
    // The whole posture in one assertion: no count, no percentage, no verdict word.
    const el = mount(<LadderNote choice={{ awareness: 'unaware', sophistication: 'identification' }} />)
    expect(el.textContent).not.toMatch(/\b\d+%|score|weak|strong|good|poor\b/i)
  })
})
