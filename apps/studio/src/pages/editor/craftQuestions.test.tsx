/**
 * IDEATE'S NAMED WAYS INTO A SUBJECT — the surface (ADR 0165, widened by ADR 0180).
 *
 * The catalogue itself, its ordering and the same-deck pairing are proven where they
 * live, in `@katib/core`'s `craft.test.ts`. This file covers only what the panel does
 * with them, and it exists because two of those facts are INVISIBLE unless something
 * renders: that a set whose order carries meaning gets a numbered list and one whose
 * order does not gets an unnumbered one, and that the pairing block appears for
 * exactly the one set whose generative move IS the pairing.
 *
 * It also holds the CHUNK SEAM ADR 0180 opened, which no rendering test can see: the
 * panel is a module of its own, `CraftTab` reaches it only through a dynamic import,
 * and nothing always-loaded may name a value from the catalogue. Its budget row is
 * held in `app/scriptExportRoutes.test.ts` beside the studio's other on-demand chunks.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { IDEA_QUESTION_SETS, ideaQuestionSet, ideaSetsIn, type IdeaQuestionSet } from '@katib/core'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { QuestionSetPicker, QuestionSetView } from './IdeatePanel'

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

const setNamed = (id: string): IdeaQuestionSet => {
  const found = ideaQuestionSet(id)
  if (!found) throw new Error(`no question set ${id}`)
  return found
}

describe('the picker', () => {
  it('offers every set the build ships, each with its plain name and its credit', () => {
    const el = mount(<QuestionSetPicker sets={IDEA_QUESTION_SETS} onOpen={() => {}} />)
    expect(el.querySelectorAll('.ed-craft-pick')).toHaveLength(IDEA_QUESTION_SETS.length)
    for (const set of IDEA_QUESTION_SETS) {
      expect(el.textContent).toContain(set.name)
      expect(el.textContent).toContain(set.attribution)
    }
  })

  /**
   * The panel lists the catalogue as two headed groups, so the picker shows the list it
   * is HANDED rather than the whole catalogue (ADR 0180). That is invisible unless
   * something renders, which is why it is checked here and not in `craft.test.ts`.
   */
  it('shows the sets it was handed and no others', () => {
    const el = mount(<QuestionSetPicker sets={ideaSetsIn('do')} onOpen={() => {}} />)
    expect(el.querySelectorAll('.ed-craft-pick')).toHaveLength(ideaSetsIn('do').length)
    for (const set of ideaSetsIn('do')) expect(el.textContent).toContain(set.name)
    for (const set of ideaSetsIn('ask')) expect(el.textContent).not.toContain(set.name)
  })

  it('opens the set that was clicked', () => {
    let opened: string | null = null
    const el = mount(<QuestionSetPicker sets={IDEA_QUESTION_SETS} onOpen={(id) => (opened = id)} />)
    const first = el.querySelector<HTMLButtonElement>('.ed-craft-pick')
    act(() => first?.click())
    expect(opened).toBe(IDEA_QUESTION_SETS[0]?.id)
  })
})

describe('one set, open', () => {
  it('numbers the steps when the order is the method, and does not when it is a menu', () => {
    const ordered = mount(<QuestionSetView set={setNamed('where-the-disagreement-is')} onClose={() => {}} />)
    expect(ordered.querySelector('ol.ed-craft-steps')).not.toBeNull()
    expect(ordered.querySelector('ul.ed-craft-steps')).toBeNull()

    act(() => root?.unmount())
    host?.remove()

    const menu = mount(<QuestionSetView set={setNamed('four-questions')} onClose={() => {}} />)
    expect(menu.querySelector('ul.ed-craft-steps')).not.toBeNull()
    expect(menu.querySelector('ol.ed-craft-steps')).toBeNull()
  })

  it('writes out every step — its short name and its question', () => {
    const set = setNamed('the-reporters-six')
    const el = mount(<QuestionSetView set={set} onClose={() => {}} />)
    expect(el.querySelectorAll('.ed-craft-step')).toHaveLength(6)
    for (const step of set.steps) {
      expect(el.textContent).toContain(step.term)
      expect(el.textContent).toContain(step.question)
    }
  })

  it('keeps the credit out of the name — a caption underneath, as ADR 0004 requires', () => {
    const set = setNamed('five-terms')
    const el = mount(<QuestionSetView set={set} onClose={() => {}} />)
    expect(el.querySelector('.ed-craft-title')?.textContent).toBe(set.name)
    expect(el.querySelector('.ed-craft-credit')?.textContent).toBe(set.attribution)
  })

  it('shows a pairing only for the set whose move is the pairing, and changes it on ask', () => {
    const el = mount(<QuestionSetView set={setNamed('five-terms')} onClose={() => {}} />)
    const words = () =>
      [...el.querySelectorAll('.ed-craft-combo-word')].map((n) => n.textContent).join('|')
    const before = words()
    expect(before).toContain('|')
    // Walking the seed reaches a different pair; ten pairs, so a handful of asks is
    // enough to prove the button does something rather than redraw the same one.
    const button = [...el.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent === 'Another pair',
    )
    expect(button).toBeDefined()
    const seen = new Set([before])
    for (let i = 0; i < 4; i += 1) {
      act(() => button?.click())
      seen.add(words())
    }
    expect(seen.size).toBeGreaterThan(1)
  })

  it('shows no pairing for a set that is a list of questions', () => {
    const el = mount(<QuestionSetView set={setNamed('already-failed')} onClose={() => {}} />)
    expect(el.querySelector('.ed-craft-combo')).toBeNull()
    expect(el.textContent).not.toContain('Two of them together')
  })

  it('offers the way back out', () => {
    let closed = false
    const el = mount(<QuestionSetView set={setNamed('four-questions')} onClose={() => (closed = true)} />)
    const back = el.querySelector<HTMLButtonElement>('.ed-craft-back')
    expect(back?.textContent).toContain('All ways in')
    act(() => back?.click())
    expect(closed).toBe(true)
  })
})

describe('the catalogue is downloaded when Ideate is opened, not when the app starts (ADR 0180)', () => {
  const HERE = dirname(fileURLToPath(import.meta.url))
  const craftTab = readFileSync(join(HERE, 'CraftTab.tsx'), 'utf8')

  it('reaches this module only through a dynamic import', () => {
    // Vite names the chunk after the module the import() reaches, so the budget row's
    // glob in `scriptExportRoutes.test.ts` is only right while this holds. A static
    // import here would put nineteen sets back into the bundle every writer loads and
    // leave that row measuring nothing — so it fails HERE, not silently in the build.
    expect(craftTab).toContain("import('./IdeatePanel')")
    expect(craftTab).not.toMatch(/^import .*from '\.\/IdeatePanel'/m)
  })

  it('keeps the catalogue out of every module the drawer loads eagerly', () => {
    // The one thing that would quietly undo the split: an always-loaded module naming a
    // VALUE from the catalogue. `CraftTab` did, to validate the remembered set id, and
    // ADR 0180 loosened that check for exactly this reason.
    for (const value of ['IDEA_QUESTION_SETS', 'ideaSetsIn', 'ideaQuestionSet', 'drawPair']) {
      expect(craftTab, `${value} is named in CraftTab.tsx`).not.toContain(`  ${value},`)
    }
  })

  it('still remembers a set across a reload, and falls back to the picker for one that is gone', () => {
    // What the looser check costs, stated as behaviour: a real id opens its set; an id
    // that names nothing opens the picker rather than an empty panel.
    expect(ideaQuestionSet(IDEA_QUESTION_SETS[0]!.id)).not.toBeNull()
    expect(ideaQuestionSet('a-set-that-was-renamed')).toBeNull()
  })
})
