import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { markPassage, type MarkedPassage, type StudioDocument } from '@katib/core'
import { lazyViewReady } from '@/testLazyReady'
import { MaterialView } from './MaterialReader'
import { selectInPage } from './pageText'

/**
 * ADR 0228 piece one: the writer marks a phrase in one source with a keyword, before any
 * draft exists to link it to. This drives the surface the way a writer does — select
 * words in the body, press "+ keyword", take the keyword the job already has or type a
 * new one — and reads back what the source then says it carries.
 */

const NOW = '2026-09-11T00:00:00.000Z'
const BODY = 'rainfall fell by a third and the price of water doubled'
const MATERIAL = { id: 'm', title: 'Interview one', sources: [], body: BODY }
const NOOP = () => undefined

const doc = (): StudioDocument => ({
  id: 'd', title: 'T', formatId: 'long', status: 'draft', createdAt: NOW, updatedAt: NOW,
  materials: [MATERIAL],
  sections: [{ id: 's', title: 'Opening', body: 'x' }],
})

/** One real mark, made by the same core act the provider calls. */
const markOf = (keyword: string, start: number, end: number, suffix = ''): MarkedPassage =>
  markPassage(doc(), 'm', start, end, keyword, {
    passageId: `p${suffix}`, anchorId: `a${suffix}`, now: NOW,
  }).markedPassages![0]!

let host: HTMLDivElement
let root: ReturnType<typeof createRoot>

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: Promise.resolve() } })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
})

function render(overrides: Partial<Parameters<typeof MaterialView>[0]> = {}) {
  act(() => {
    root.render(
      <MaterialView
        material={MATERIAL}
        documentWord="script"
        onEdit={NOOP}
        passageLinks={[]}
        passageTarget={null}
        onCancelPassageTarget={NOOP}
        onLinkPassage={() => null}
        onJumpPassage={NOOP}
        onUnlinkPassage={NOOP}
        markedPassages={[]}
        keywordSuggestions={[]}
        onMarkPassage={NOOP}
        onUnmarkPassage={NOOP}
        onInsertPassage={NOOP}
        insertUnavailableReason={null}
        onRemove={NOOP}
        fileActs={{ open: NOOP, download: NOOP, replace: NOOP }}
        focusToken={0}
        onAddSource={NOOP}
        onEditSource={NOOP}
        onRemoveSource={NOOP}
        onMoveSource={NOOP}
        {...overrides}
      />,
    )
  })
}

const body = (): HTMLElement => host.querySelector<HTMLElement>('.mr-page')!
const addButton = (): HTMLButtonElement =>
  host.querySelector<HTMLButtonElement>('.mr-selection-acts .ed-thread-plus')!

/** React holds the field's value, so a bare `field.value = …` is invisible to it — the
 *  native setter plus an `input` event is what `InspectorTab.test.tsx` already uses. */
function typeInto(field: HTMLInputElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
  if (!descriptor?.set) throw new Error('input value setter is unavailable')
  descriptor.set.call(field, value)
  field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
}

/**
 * Select words in the page the way a writer does (a DOM range), let the surface hear it,
 * and wait for the acts at them, fetched the first time they show (`actsOnWords.tsx`).
 */
async function select(start: number, end: number) {
  act(() => {
    selectInPage(body(), start, end)
    document.dispatchEvent(new Event('selectionchange'))
  })
  await lazyViewReady(() => host, '.mr-selection-acts')
}

describe('a passage carries a keyword (ADR 0228)', () => {
  it('offers nothing to mark until words are selected, then offers it at them', async () => {
    // The acts appear at the selection (`acting-on-words-selected-in-a-source.md`): with no
    // words in hand there is nothing on screen, rather than a greyed bar (ADR 0244 §3).
    render()
    expect(host.querySelector('.mr-selection-acts')).toBeNull()
    await select(0, 8)
    expect(addButton().disabled).toBe(false)
    expect(addButton().getAttribute('aria-label')).toBe('Add a keyword to “rainfall”')
  })

  it('writes the keyword on the selected words when the writer names it', async () => {
    const mark = vi.fn()
    render({ onMarkPassage: mark })
    await select(0, 8)
    act(() => addButton().click())
    const field = host.querySelector<HTMLInputElement>('.ed-thread-input')!
    act(() => {
      typeInto(field, 'Water')
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    expect(mark).toHaveBeenCalledWith('m', 0, 8, 'Water')
  })

  it('offers the keywords the job already carries, so a second passage joins the set', async () => {
    render({ keywordSuggestions: ['Trust', 'Water'] })
    await select(0, 8)
    act(() => addButton().click())
    const options = [...host.querySelectorAll('datalist option')].map((o) => o.getAttribute('value'))
    expect(options).toEqual(['Trust', 'Water'])
  })

  it('lists what the source carries, grouped by keyword, each row jumpable', () => {
    render({ markedPassages: [markOf('Water', 0, 8), markOf('Cost', 34, 39, '-2')] })
    const headings = [...host.querySelectorAll('.mr-marks__keyword')].map((el) => el.textContent)
    expect(headings).toEqual(['Cost', 'Water'])
    expect(host.querySelector('.mr-marks__title')?.textContent).toBe('2 keywords in this source')
    const list = host.querySelector<HTMLElement>('.mr-marks__list')!
    expect(list.getAttribute('aria-label')).toBe('Passages marked Cost in Interview one')
    const go = host.querySelector<HTMLButtonElement>('.mr-mark__actions button')!
    act(() => go.click())
    // Zotero's "Show on Page": the page marks the words, selects them and scrolls to them.
    expect(host.querySelector('.mr-page__found')?.textContent).toBe(BODY.slice(34, 39))
    expect(window.getSelection()?.toString()).toBe(BODY.slice(34, 39))
    expect(document.activeElement).toBe(body())
  })

  it('shows the keywords already on the selected words, and takes one off', async () => {
    const unmark = vi.fn()
    render({ markedPassages: [markOf('Water', 0, 8)], onUnmarkPassage: unmark })
    await select(0, 8)
    const chip = host.querySelector<HTMLElement>('.mr-selection-acts .ed-thread-label')!
    expect(chip.textContent).toBe('Water')
    const remove = host.querySelector<HTMLButtonElement>('.mr-selection-acts .ed-thread-remove')!
    act(() => remove.click())
    expect(unmark).toHaveBeenCalledWith('p', 'Water')
  })

  it('says when a marked passage is also linked into the script', () => {
    const marked = markOf('Water', 0, 8)
    render({
      markedPassages: [marked],
      passageLinks: [{
        id: 'link',
        material: { ...marked.material, id: 'link-anchor' },
        manuscript: { id: 'ms', sectionId: 's', start: 0, end: 1, quote: 'x', prefix: '', suffix: '', state: 'attached' },
        createdAt: NOW,
      }],
    })
    expect(host.querySelector('.mr-mark__state')?.textContent).toBe('Attached · Linked to the script')
  })
})
