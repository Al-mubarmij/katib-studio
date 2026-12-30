import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type LexiconEntry, type StudioDocument, type TermPlace, type TermRenamePlace } from '@katib/core'
import type { JobWideOutcome } from '@/features/session/StudioProvider'
import { TermsView, type TermsViewProps } from './TermsView'
import type { OpenTerm, TermJob } from './termPlaces'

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
  onRenameEverywhere: NonNullable<TermsViewProps['onRenameEverywhere']>
  onOpenDocument: (id: string) => void
  openDocumentId: string
  open: OpenTerm | null
  onOpen: (open: OpenTerm | null) => void
  job: TermJob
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
    // Under a long list it would be out of sight: the caret goes there, which brings it in.
    expect(document.activeElement).toBe(view.host.querySelector('.tm-input--word'))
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

/**
 * A NAME'S OWN PAGE (ADR 0257 VD-2). What a place is belongs to core's `termPlaces.test.ts`; the
 * whole journey is walked in the browser (`e2e/namesPage.spec.ts`).
 */
describe('a name’s own page', () => {
  const written = (id: string, title: string, body: string): StudioDocument => ({
    id,
    title: `The ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s`, title, body }],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  })
  const script = written('script', 'Khartoum at dawn', 'North of Khartoum.')
  const short = written('short', 'The bridge', 'They left Al-Khartum.')
  const khartoum: LexiconEntry = { id: 'a', word: 'Khartoum', note: 'the capital', aliases: ['Al-Khartum'] }

  async function openPage(entries: readonly LexiconEntry[], extra: Partial<TermJob> = {}, more: ExtraProps = {}) {
    const read = () => Promise.resolve([script, short].map((document) => ({ document, title: document.title })))
    const view = mount(entries, {
      open: { id: entries[0]!.id },
      onOpen: () => undefined,
      job: { read, openDocument: script, onGoTo: () => undefined, onOpenPronunciation: () => undefined, ...extra },
      ...more,
    })
    await act(() => Promise.resolve())
    return view
  }
  const placesOn = (view: { host: HTMLElement }) =>
    [...view.host.querySelectorAll('.tm-place')].map((row) => row.textContent)

  it('is offered by a row only to a shell that holds which one is open', () => {
    expect(mount([khartoum]).button('Open Khartoum')).toBeUndefined()
    const opened: (OpenTerm | null)[] = []
    mount([khartoum], { onOpen: (open) => opened.push(open) }).button('Open Khartoum')?.click()
    expect(opened).toEqual([{ id: 'a' }])
  })

  it('lists every place in any of its spellings, by document and section, with the count', async () => {
    const view = await openPage([khartoum])
    expect(view.host.querySelector('.tm-places__count')?.textContent).toBe('3 places in 2 documents')
    expect(placesOn(view)).toEqual(['Khartoum at dawn', 'North of Khartoum.', 'They left Al-Khartum.'])
    expect([...view.host.querySelectorAll('.tm-place strong')].map((mark) => mark.textContent)).toEqual(['Khartoum', 'Khartoum', 'Al-Khartum'])
    expect([...view.host.querySelectorAll('h3')].map((title) => title.textContent)).toEqual(['The script', 'The short'])
  })

  it('takes a removed spelling’s places off the list', async () => {
    const view = await openPage([khartoum])
    act(() => view.button('Remove the spelling Al-Khartum')?.click())
    expect(view.entries()[0]?.aliases).toBeUndefined()
    expect(placesOn(view)).toEqual(['Khartoum at dawn', 'North of Khartoum.'])
  })

  it('reads the open document as it stands, not as it was when the job was read', async () => {
    const view = await openPage([khartoum], { openDocument: written('script', 'At dawn', 'Nobody.') })
    expect(placesOn(view)).toEqual(['They left Al-Khartum.'])
  })

  it('goes to the place pressed, and keeps which one and how the documents spell the word', async () => {
    const went: TermPlace[] = []
    const opened: (OpenTerm | null)[] = []
    const view = await openPage([khartoum], { onGoTo: (place) => went.push(place) }, { onOpen: (open) => opened.push(open) })
    act(() => view.host.querySelectorAll<HTMLButtonElement>('.tm-place')[1]?.click())
    expect(went).toMatchObject([{ documentId: 'script', sectionId: 'script-s', field: 'body', start: 9, end: 17 }])
    expect(opened).toEqual([{ id: 'a', place: 'script/script-s/body/9', was: 'Khartoum' }])
  })

  it('says so for a name in no document, and nothing at all for a job that will not load', async () => {
    const none = await openPage([{ id: 'b', word: 'Port Sudan' }])
    expect(none.host.textContent).toContain('“Port Sudan” is not in any document.')
    expect(none.host.querySelector('input[type="checkbox"]')).toBeNull()
    const failed = await openPage([khartoum], { read: () => Promise.reject(new Error('no store')) })
    expect(failed.host.querySelector('.tm-places')).toBeNull()
    expect(failed.host.textContent).not.toContain('is not in any document')
  })

  it('points to the Pronunciation list that has the name, and copies nothing from it', async () => {
    const said = { ...short, deliverables: { terms: [{ id: 't', term: 'al-khartum', respelling: 'khar-TOOM' }] } } as unknown as StudioDocument
    const asked: string[] = []
    const view = await openPage([khartoum], {
      read: () => Promise.resolve([script, said].map((document) => ({ document, title: document.title }))),
      onOpenPronunciation: (id) => asked.push(id),
    })
    act(() => view.button('Open Pronunciation')?.click())
    expect(asked).toEqual(['short'])
    expect(view.host.textContent).not.toContain('khar-TOOM')
    expect((await openPage([khartoum])).button('Open Pronunciation')).toBeUndefined()
  })
})

/**
 * TWO NAMES INTO ONE, AND ONE BACK OUT (ADR 0257 VD-3): what the sentence says of each case, the
 * rename that merges, and what stays in hand. The journeys are `e2e/namesMerge.spec.ts`.
 */
describe('two names into one', () => {
  const alias: LexiconEntry = { id: 'a', word: 'Khartum', note: 'Old signs.' }
  const capital: LexiconEntry = { id: 'b', word: 'Khartoum', note: 'The capital.', aliases: ['Al-Khartum'] }
  const says = (view: { host: HTMLElement }) => [...view.host.querySelectorAll('.tm-merge p')].map((line) => line.textContent)
  const words = (view: { host: HTMLElement }) => [...view.host.querySelectorAll<HTMLInputElement>('[aria-label="Word or name"]')]
  const click = (view: { button: (label: string) => HTMLButtonElement | undefined }, label: string) => act(() => view.button(label)?.click())

  it('says nothing until a spelling is shared, and then which kind it is', () => {
    const view = mount([alias, capital, { id: 'c', word: 'Omdurman' }])
    expect(says(view)).toEqual([])
    type(words(view)[0]!, 'Khartoum')
    expect(says(view)).toEqual(['“Khartoum” is already a name here, so the two become one.'])
    type(words(view)[0]!, 'Al-Khartum')
    expect(says(view)).toEqual(['“Al-Khartum” is already a spelling of “Khartoum”, so the two become one.'])
    type(words(view)[0]!, 'Khartoum North')
    expect(says(view)).toEqual([])
  })

  it('says it of three, of more, and of two different ones', () => {
    const same = ['a', 'b', 'c', 'd'].map((id) => ({ id, word: 'Khartoum' }))
    expect(says(mount(same.slice(0, 3)))).toEqual(['“Khartoum” is already a name here, so the three become one.'])
    expect(says(mount(same))).toEqual(['“Khartoum” is already a name here, so the 4 become one.'])
    expect(says(mount([alias, { id: 'b', word: 'Khurtum' }, { id: 'c', word: 'Khartoum', aliases: ['Khartum', 'Khurtum'] }], { open: { id: 'c' } }))).toEqual([
      '“Khartum” is already a name here and “Khurtum” is already a name here, so the three become one.',
    ])
  })

  it('merges into the row it is pressed on, which stays', () => {
    const view = mount([alias, capital], { onRenameEverywhere: () => Promise.resolve({ changed: [], failure: null }) })
    type(words(view)[0]!, 'Khartoum')
    click(view, 'Merge: Khartoum')
    expect(view.entries()).toEqual([{ id: 'a', word: 'Khartoum', note: 'Old signs. · The capital.', aliases: ['Khartum', 'Al-Khartum'] }])
    expect(says(view)).toEqual([])
    // The documents still write the old word, so the rename still has something to do.
    expect(view.button('Rename in every document: Khartoum')?.disabled).toBe(false)
  })

  it('hands the merge to the rename, and not where there is none to make', async () => {
    const asked: (readonly LexiconEntry[] | undefined)[] = []
    const view = mount([alias, capital], {
      onRenameEverywhere: (_from, _to, names) => {
        asked.push(names?.(view.entries()))
        return Promise.resolve({ changed: [{ id: 'one', title: 'One', count: 1 }], failure: null } satisfies JobWideOutcome)
      },
    })
    type(words(view)[0]!, 'Khartoum')
    await act(async () => {
      view.button('Rename in every document: Khartoum')?.click()
      await Promise.resolve()
    })
    type(words(view)[1]!, 'Port Sudan')
    await act(async () => {
      view.button('Rename in every document: Port Sudan')?.click()
      await Promise.resolve()
    })
    expect(asked).toEqual([[{ id: 'a', word: 'Khartoum', note: 'Old signs. · The capital.', aliases: ['Khartum', 'Al-Khartum'] }], undefined])
  })

  it('keeps the old word in hand when a rename that merged could not read the job', async () => {
    const view = mount([alias, capital], { onRenameEverywhere: () => Promise.resolve({ changed: [], failure: 'Sorry, that word could not be changed.' }) })
    type(words(view)[0]!, 'Khartoum')
    await act(async () => {
      view.button('Rename in every document: Khartoum')?.click()
      await Promise.resolve()
    })
    expect(view.host.textContent).toContain('Sorry, that word could not be changed.')
    click(view, 'Merge: Khartoum')
    expect(view.entries()[0]?.aliases).toEqual(['Khartum', 'Al-Khartum'])
  })

  it('opens a split spelling’s page, and names the one it came from', () => {
    const opened: (OpenTerm | null)[] = []
    const view = mount([capital], { open: { id: 'b' }, onOpen: (open) => opened.push(open) })
    click(view, 'Al-Khartum')
    act(() => [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((row) => row.textContent?.includes('Split into a separate name'))?.click())
    expect(view.entries()).toEqual([{ id: 'b', word: 'Khartoum', note: 'The capital.' }, { id: 'minted', word: 'Al-Khartum' }])
    expect(opened).toEqual([{ id: 'minted', from: 'b' }])
  })

  it('leaves a page whose name is gone for the one it came from, or for the list', () => {
    const opened: (OpenTerm | null)[] = []
    mount([capital], { open: { id: 'gone', from: 'b' }, onOpen: (open) => opened.push(open) })
    mount([capital], { open: { id: 'gone', from: 'gone too' }, onOpen: (open) => opened.push(open) })
    expect(opened).toEqual([{ id: 'b' }, null])
  })
})
