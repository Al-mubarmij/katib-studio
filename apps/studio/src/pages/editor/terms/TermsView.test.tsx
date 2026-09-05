import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type LexiconEntry } from '@katib/core'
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

function mount(entries: readonly LexiconEntry[]) {
  const host = document.createElement('div')
  document.body.append(host)
  let current = entries
  const edits: string[] = []
  const render = () =>
    act(() =>
      createRoot(host).render(
        <TermsView
          entries={current}
          onEdit={(updater, key) => {
            current = updater(current)
            if (key) edits.push(key)
          }}
          mintId={() => 'minted'}
        />,
      ),
    )
  render()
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
    act(() => view.button('Add a word')?.click())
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
})
