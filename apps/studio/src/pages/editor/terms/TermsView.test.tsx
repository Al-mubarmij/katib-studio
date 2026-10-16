import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type LexiconEntry, type TermRenamePlace } from '@katib/core'
import type { JobWideOutcome } from '@/features/session/StudioProvider'
import { TermsView } from './TermsView'

/**
 * NAMES AND TERMS, the page (ADR 0186).
 *
 * The form is the checker's own standing list — every word added, each with a remove
 * beside it, plus one control that adds a row (Word's Edit Word List, Google Docs'
 * personal-dictionary page, ProWritingAid's own) carrying the editorial style sheet's
 * word-plus-decision row (research/writers-own-words-dictionaries-and-glossaries.md
 * §1, §2). These tests hold the claims that make it that page rather than a form.
 */

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  document.body.replaceChildren()
})

type ExtraProps = Partial<{
  onRenameEverywhere: (from: string, to: string) => Promise<JobWideOutcome>
  onOpenDocument: (id: string) => void
  openDocumentId: string
}>

function mount(entries: readonly LexiconEntry[], extra: ExtraProps = {}) {
  const host = document.createElement('div')
  document.body.append(host)
  let current = entries
  const edits: string[] = []
  const root = createRoot(host)
  // One root, redrawn on every edit, because the list is controlled: without the redraw
  // a field the test types into would snap back to the prop it was given.
  const draw = () =>
    root.render(
      <TermsView
        entries={current}
        onEdit={(updater, key) => {
          current = updater(current)
          if (key) edits.push(key)
          draw()
        }}
        mintId={() => 'minted'}
        {...extra}
      />,
    )
  act(() => draw())
  return {
    host,
    edits,
    entries: () => current,
    button: (label: string) =>
      [...host.querySelectorAll<HTMLButtonElement>('button')].find(
        (element) => element.textContent === label || element.getAttribute('aria-label') === label,
      ),
    field: (label: string) => host.querySelector<HTMLInputElement>(`[aria-label="${label}"]`),
  }
}

/**
 * Type into a controlled input: set through the prototype value setter so React's change
 * tracker sees it, then fire `input`, which is what React binds `onChange` to.
 */
function type(field: HTMLInputElement, value: string) {
  // eslint-disable-next-line @typescript-eslint/unbound-method -- invoked immediately via .call below
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
  act(() => {
    setter.call(field, value)
    field.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

/**
 * Press the rename and let its promise settle: the act answers asynchronously, and the
 * list of places is drawn from what it answers with.
 */
async function press(view: { button: (label: string) => HTMLButtonElement | undefined }) {
  await act(async () => {
    view.button('Rename in every document')?.click()
    await Promise.resolve()
  })
}

describe('the Names and terms page', () => {
  it('says plainly that it is empty, and what would be here', () => {
    const view = mount([])
    const empty = view.host.querySelector('.w-empty')
    expect(empty?.textContent).toContain('Nothing here yet')
    // Honest absence names what belongs here AND what it is for, never "not built yet".
    expect(empty?.textContent).toContain('spells its own way')
    expect(view.host.querySelectorAll('.tm-row')).toHaveLength(0)
  })

  it('adds an empty row for the writer to type into', () => {
    const view = mount([])
    act(() => {
      view.button('Add a word')?.click()
    })
    expect(view.entries()).toEqual([{ id: 'minted', word: '' }])
  })

  it('shows one row per word, with a Remove that names the word it removes', () => {
    const view = mount([
      { id: 'a', word: 'Khartoum', note: 'the capital' },
      { id: 'b', word: 'خديجة' },
    ])
    expect(view.host.querySelectorAll('.tm-row')).toHaveLength(2)
    expect(view.button('Remove Khartoum')).toBeTruthy()
    expect(view.button('Remove خديجة')).toBeTruthy()
    act(() => view.button('Remove Khartoum')?.click())
    expect(view.entries()).toEqual([{ id: 'b', word: 'خديجة' }])
  })

  it('names an empty row’s Remove without pretending it has a word', () => {
    const view = mount([{ id: 'a', word: '' }])
    expect(view.button('Remove this word')).toBeTruthy()
  })

  it('lets each field find its own direction, so both languages share one list', () => {
    // No language select: the letters already say which way the word runs, and a
    // bilingual writer types both into the same list.
    const view = mount([{ id: 'a', word: 'خديجة', note: 'the reporter' }])
    for (const field of view.host.querySelectorAll('input')) {
      expect(field.getAttribute('dir')).toBe('auto')
    }
  })

  it('coalesces typing per field, so ⌘Z takes back a word and not the whole list', () => {
    const view = mount([{ id: 'a', word: 'Khartou' }])
    type(view.field('Word or name')!, 'Khartoum')
    expect(view.edits).toEqual(['lexicon:a:word'])
    expect(view.entries()).toEqual([{ id: 'a', word: 'Khartoum' }])
  })

  it('drops an emptied note rather than storing a blank one', () => {
    const view = mount([{ id: 'a', word: 'Khartoum', note: 'the capital' }])
    type(view.field('What it is')!, '')
    expect(view.entries()).toEqual([{ id: 'a', word: 'Khartoum' }])
  })

  it('offers no rename at all to a shell that cannot do one', () => {
    const view = mount([{ id: 'a', word: 'Acme Cloud' }])
    expect(view.button('Rename in every document')).toBeUndefined()
  })
})

/**
 * RENAME A TERM ACROSS THE JOB (ADR 0225) — the act the row grew. The job-wide swap
 * itself is core's (`renameTerm.test.ts`); what is held here is the row: when the act is
 * offered, which two words it is given, and what the writer is shown afterwards.
 */
describe('renaming a word in every document of the job', () => {
  const two: TermRenamePlace[] = [
    { id: 'message', title: 'Message', count: 2 },
    { id: 'email', title: 'Launch email', count: 1 },
  ]

  it('has nothing to do until the word actually changes', () => {
    const view = mount([{ id: 'a', word: 'Acme Cloud' }], {
      onRenameEverywhere: () => Promise.resolve({ changed: [], failure: null }),
    })
    expect(view.button('Rename in every document')?.disabled).toBe(true)
    type(view.field('Word or name')!, 'Acme Nimbus')
    expect(view.button('Rename in every document')?.disabled).toBe(false)
  })

  it('lets a word added on this visit be renamed once its first spelling is committed', async () => {
    // Found by the walkthrough of 2026-09-11: a row added blank seeded a blank "as the
    // documents spell it", so the control stayed grey for the whole visit. The first
    // spelling the field loses focus with is the seed; the correction after it renames.
    const asked: [string, string][] = []
    const view = mount([], {
      onRenameEverywhere: (from, to) => {
        asked.push([from, to])
        return Promise.resolve({ changed: [], failure: null })
      },
    })
    act(() => view.button('Add a word')?.click())
    const field = view.field('Word or name')!
    type(field, 'delivery')
    expect(view.button('Rename in every document')?.disabled).toBe(true)
    act(() => {
      field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    })
    type(view.field('Word or name')!, 'shipping')
    expect(view.button('Rename in every document')?.disabled).toBe(false)
    await press(view)
    expect(asked).toEqual([['delivery', 'shipping']])
  })

  it('never offers to rename a word to nothing', () => {
    const view = mount([{ id: 'a', word: 'Acme Cloud' }], {
      onRenameEverywhere: () => Promise.resolve({ changed: [], failure: null }),
    })
    type(view.field('Word or name')!, '')
    expect(view.button('Rename in every document')?.disabled).toBe(true)
  })

  it('names the word it acts on, so the control can be reached by voice', () => {
    const view = mount([{ id: 'a', word: 'Acme Cloud' }], {
      onRenameEverywhere: () => Promise.resolve({ changed: [], failure: null }),
    })
    type(view.field('Word or name')!, 'Acme Nimbus')
    const control = view.button('Rename in every document')
    expect(control?.getAttribute('aria-label')).toBe('Rename in every document: Acme Nimbus')
  })

  it('is given the word the documents still spell and the word the writer typed', async () => {
    const asked: [string, string][] = []
    const view = mount([{ id: 'a', word: 'Acme Cloud' }], {
      onRenameEverywhere: (from, to) => {
        asked.push([from, to])
        return Promise.resolve({ changed: two, failure: null })
      },
    })
    type(view.field('Word or name')!, 'Acme Nimbus')
    await press(view)
    expect(asked).toEqual([['Acme Cloud', 'Acme Nimbus']])
  })

  it('reports one row per document, with the count, each one opening that document', async () => {
    const opened: string[] = []
    const view = mount([{ id: 'a', word: 'Acme Cloud' }], {
      onRenameEverywhere: () => Promise.resolve({ changed: two, failure: null }),
      onOpenDocument: (id) => opened.push(id),
      openDocumentId: 'message',
    })
    type(view.field('Word or name')!, 'Acme Nimbus')
    await press(view)
    const rows = [...view.host.querySelectorAll<HTMLButtonElement>('.tm-result .ed-findings-row')]
    expect(rows).toHaveLength(2)
    expect(rows[0]?.textContent).toContain('Message')
    expect(rows[0]?.textContent).toContain('2 places')
    expect(rows[1]?.textContent).toContain('Launch email')
    expect(rows[1]?.textContent).toContain('one place')
    act(() => rows[1]?.click())
    expect(opened).toEqual(['email'])
  })

  it('says plainly that the documents it saved cannot be taken back by Undo', async () => {
    const view = mount([{ id: 'a', word: 'Acme Cloud' }], {
      onRenameEverywhere: () => Promise.resolve({ changed: two, failure: null }),
      openDocumentId: 'message',
    })
    type(view.field('Word or name')!, 'Acme Nimbus')
    await press(view)
    const note = view.host.querySelector('.tm-result__note')?.textContent ?? ''
    expect(note).toContain('Changed in 2 documents.')
    expect(note).toContain('Undo takes back the open one only')
  })

  it('says so when the word is in none of them, instead of an empty list', async () => {
    const view = mount([{ id: 'a', word: 'Acme Cloud' }], {
      onRenameEverywhere: () => Promise.resolve({ changed: [], failure: null }),
      openDocumentId: 'message',
    })
    type(view.field('Word or name')!, 'Acme Nimbus')
    await press(view)
    expect(view.host.querySelector('.tm-result__note')?.textContent).toBe(
      '“Acme Cloud” is not in any document.',
    )
    expect(view.host.querySelectorAll('.tm-result .ed-findings-row')).toHaveLength(0)
  })

  it('renames from the word that landed the next time, not from the one before it', async () => {
    const asked: [string, string][] = []
    const view = mount([{ id: 'a', word: 'Acme Cloud' }], {
      onRenameEverywhere: (from, to) => {
        asked.push([from, to])
        return Promise.resolve({ changed: two, failure: null })
      },
    })
    type(view.field('Word or name')!, 'Acme Nimbus')
    await press(view)
    type(view.field('Word or name')!, 'Acme Aurora')
    await press(view)
    expect(asked).toEqual([
      ['Acme Cloud', 'Acme Nimbus'],
      ['Acme Nimbus', 'Acme Aurora'],
    ])
  })
})
