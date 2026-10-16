import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type JobKeywordRow } from '@katib/core'
import type { JobWideOutcome } from '@/features/session/StudioProvider'
import { KeywordBoardView } from './KeywordBoardView'

/**
 * THE KEYWORDS BOARD, the page (ADR 0229).
 *
 * The job-wide reading and the swap itself are core's (`renameKeyword.test.ts`); the
 * write loop is the provider's. What is held here is the PAGE: what it shows when the
 * job has marked nothing, what a group is made of, when the act is offered, what the
 * writer is told before the press that would merge two keywords, and where a row goes.
 */

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  document.body.replaceChildren()
})

const READING: JobKeywordRow[] = [
  {
    keyword: 'price',
    documentCount: 2,
    places: [
      {
        documentId: 'message',
        documentTitle: 'Message',
        kind: 'section',
        sectionId: 's1',
        sectionTitle: 'Hook',
      },
      {
        documentId: 'message',
        documentTitle: 'Message',
        kind: 'passage',
        materialId: 'm1',
        materialTitle: 'Interview 1',
        passageId: 'p1',
        quote: 'the price is what stopped them',
      },
      {
        documentId: 'email',
        documentTitle: 'Launch email',
        kind: 'section',
        sectionId: 's1',
        sectionTitle: 'Subject',
      },
    ],
  },
  {
    keyword: 'trust',
    documentCount: 1,
    places: [
      {
        documentId: 'message',
        documentTitle: 'Message',
        kind: 'section',
        sectionId: 's2',
        sectionTitle: 'Proof',
      },
    ],
  },
]

type ExtraProps = Partial<{
  onRenameEverywhere: (from: string, to: string) => Promise<JobWideOutcome>
  onOpenSection: (documentId: string, sectionId: string) => void
  onOpenPassage: (documentId: string, materialId: string) => void
  openDocumentId: string
}>

/**
 * The reading is a FUNCTION, not a value, because the board re-reads the job after each
 * act — a test whose reading could not change could never show what the writer sees
 * once the merge has happened.
 */
async function mount(reading: JobKeywordRow[] | (() => JobKeywordRow[]), extra: ExtraProps = {}) {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const read = typeof reading === 'function' ? reading : () => reading
  await act(async () => {
    root.render(<KeywordBoardView onRead={() => Promise.resolve(read())} {...extra} />)
    await Promise.resolve()
  })
  return {
    host,
    button: (label: string) =>
      [...host.querySelectorAll<HTMLButtonElement>('button')].find(
        (element) => element.textContent === label || element.getAttribute('aria-label') === label,
      ),
    buttons: (label: string) =>
      [...host.querySelectorAll<HTMLButtonElement>('button')].filter(
        (element) => element.textContent === label,
      ),
    field: (label: string) => host.querySelector<HTMLInputElement>(`[aria-label="${label}"]`),
    groups: () => [...host.querySelectorAll<HTMLElement>('.kb-group')],
    text: () => host.textContent ?? '',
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

/** Press the act and let both promises settle: the rename answers, then the board re-reads. */
async function press(button: HTMLButtonElement | undefined) {
  await act(async () => {
    button?.click()
    await Promise.resolve()
    await Promise.resolve()
  })
}

describe('the Keywords board', () => {
  it('says plainly that nothing is marked, and names both ways to mark something', async () => {
    const view = await mount([])
    const empty = view.host.querySelector('.w-empty')
    expect(empty?.textContent).toContain('Nothing marked yet')
    // Honest absence names the CONTROL a writer can reach, never "not built yet".
    expect(empty?.textContent).toContain('Keywords card')
    expect(empty?.textContent).toContain('+ keyword')
    expect(view.groups()).toHaveLength(0)
  })

  it('shows one group per keyword, with its own field', async () => {
    const view = await mount(READING)
    expect(view.groups()).toHaveLength(2)
    expect(view.field('Keyword: price')?.value).toBe('price')
    expect(view.field('Keyword: trust')?.value).toBe('trust')
  })

  it('counts the places and the documents a keyword reaches', async () => {
    const view = await mount(READING)
    expect(view.groups()[0]?.textContent).toContain('3 places in 2 documents')
    expect(view.groups()[1]?.textContent).toContain('one place in one document')
  })

  it('draws one row per place, each stamped with what kind of place it is', async () => {
    const view = await mount(READING)
    const rows = [...view.groups()[0]!.querySelectorAll<HTMLButtonElement>('.ed-findings-row')]
    expect(rows).toHaveLength(3)
    expect(rows[0]?.querySelector('.ed-findings-kind')?.textContent).toBe('Section')
    expect(rows[0]?.querySelector('.ed-findings-msg')?.textContent).toBe('Message · Hook')
    expect(rows[1]?.querySelector('.ed-findings-kind')?.textContent).toBe('Passage')
    expect(rows[1]?.querySelector('.ed-findings-msg')?.textContent).toBe(
      'Message · Interview 1 · “the price is what stopped them”',
    )
    expect(rows[2]?.querySelector('.ed-findings-msg')?.textContent).toBe('Launch email · Subject')
  })

  it('names each row in full, with the verb in front (WCAG 2.4.6)', async () => {
    const view = await mount(READING)
    const rows = [...view.groups()[0]!.querySelectorAll<HTMLButtonElement>('.ed-findings-row')]
    expect(rows[0]?.getAttribute('aria-label')).toBe('Go to this section: Message · Hook')
    expect(rows[1]?.getAttribute('aria-label')).toBe(
      'Go to this passage: Message · Interview 1 · “the price is what stopped them”',
    )
  })

  it('offers no rename at all to a shell that cannot do one', async () => {
    const view = await mount(READING)
    expect(view.button('Rename in every document')).toBeUndefined()
  })

  it('has nothing to do until the keyword actually changes, and never to nothing', async () => {
    const view = await mount(READING, { onRenameEverywhere: () => Promise.resolve({ changed: [], failure: null }) })
    expect(view.buttons('Rename in every document')[0]?.disabled).toBe(true)
    type(view.field('Keyword: price')!, 'cost of it')
    expect(view.buttons('Rename in every document')[0]?.disabled).toBe(false)
    type(view.field('Keyword: price')!, '   ')
    expect(view.buttons('Rename in every document')[0]?.disabled).toBe(true)
  })

  it('names the keyword it acts on, so the control can be reached by voice', async () => {
    const view = await mount(READING, { onRenameEverywhere: () => Promise.resolve({ changed: [], failure: null }) })
    type(view.field('Keyword: price')!, 'cost of it')
    expect(view.button('Rename in every document: cost of it')).toBeTruthy()
  })

  it('says, before the press, when the new name would merge two keywords into one', async () => {
    const view = await mount(READING, { onRenameEverywhere: () => Promise.resolve({ changed: [], failure: null }) })
    expect(view.host.querySelector('.kb-merge')).toBeNull()
    type(view.field('Keyword: price')!, 'trust')
    expect(view.host.querySelector('.kb-merge')?.textContent).toBe(
      '“trust” is already a keyword here, so the two become one.',
    )
    // A name nothing else carries is an ordinary rename and says nothing extra.
    type(view.field('Keyword: price')!, 'cost')
    expect(view.host.querySelector('.kb-merge')).toBeNull()
  })

  it('is given the keyword the documents carry and the one the writer typed', async () => {
    const asked: [string, string][] = []
    const view = await mount(READING, {
      onRenameEverywhere: (from, to) => {
        asked.push([from, to])
        return Promise.resolve({ changed: [], failure: null })
      },
    })
    type(view.field('Keyword: price')!, 'cost')
    await press(view.button('Rename in every document: cost'))
    expect(asked).toEqual([['price', 'cost']])
  })

  it('merges two groups into one: the act runs, the board re-reads, one group is left', async () => {
    // The merge, end to end on this page: "price" renamed to "trust", which the board
    // already carries. What proves it is the SECOND reading — the page shows what the
    // documents say afterwards, never a list it patched up itself.
    let reading = READING
    const view = await mount(
      () => reading,
      {
        onRenameEverywhere: () => {
          reading = [{ ...READING[1]!, documentCount: 2, places: [...READING[1]!.places] }]
          return Promise.resolve({ changed: [{ id: 'message', title: 'Message', count: 1 }], failure: null })
        },
        openDocumentId: 'message',
      },
    )
    type(view.field('Keyword: price')!, 'trust')
    await press(view.button('Rename in every document: trust'))
    expect(view.groups()).toHaveLength(1)
    expect(view.field('Keyword: trust')?.value).toBe('trust')
  })

  it('reports what changed under the group that now holds the places', async () => {
    let reading = READING
    const view = await mount(
      () => reading,
      {
        onRenameEverywhere: () => {
          reading = [{ ...READING[1]!, documentCount: 2, places: [...READING[1]!.places] }]
          return Promise.resolve({
            changed: [
            { id: 'message', title: 'Message', count: 2 },
            { id: 'email', title: 'Launch email', count: 1 },
            ],
            failure: null,
          })
        },
        openDocumentId: 'message',
      },
    )
    type(view.field('Keyword: price')!, 'trust')
    await press(view.button('Rename in every document: trust'))
    const said = view.host.querySelector('.kb-result')
    expect(said?.getAttribute('role')).toBe('status')
    expect(said?.textContent).toContain('Changed in 2 documents.')
    expect(said?.textContent).toContain('Undo takes back the open one only')
  })

  it('says nothing about Undo when only the open document changed', async () => {
    let reading = READING
    const view = await mount(
      () => reading,
      {
        onRenameEverywhere: () => {
          reading = [{ ...READING[0]!, keyword: 'cost' }, READING[1]!]
          return Promise.resolve({ changed: [{ id: 'message', title: 'Message', count: 2 }], failure: null })
        },
        openDocumentId: 'message',
      },
    )
    type(view.field('Keyword: price')!, 'cost')
    await press(view.button('Rename in every document: cost'))
    expect(view.host.querySelector('.kb-result')?.textContent).toBe('Changed in one document.')
  })

  it('sends a section row to its section, in its own document', async () => {
    const went: [string, string][] = []
    const view = await mount(READING, { onOpenSection: (doc, section) => went.push([doc, section]) })
    const rows = [...view.groups()[0]!.querySelectorAll<HTMLButtonElement>('.ed-findings-row')]
    act(() => rows[2]?.click())
    expect(went).toEqual([['email', 's1']])
  })

  it('sends a passage row to the source it is in, in its own document', async () => {
    const went: [string, string][] = []
    const view = await mount(READING, {
      onOpenPassage: (doc, material) => went.push([doc, material]),
    })
    const rows = [...view.groups()[0]!.querySelectorAll<HTMLButtonElement>('.ed-findings-row')]
    act(() => rows[1]?.click())
    expect(went).toEqual([['message', 'm1']])
  })

  it('offers no remove-everywhere: a keyword comes off one place at a time', async () => {
    // A stated limit of ADR 0229, held here so it cannot be added without the ADR being
    // rewritten: the × in the Inspector and "Remove keyword" under a source are the two
    // ways off, and neither is a job-wide sweep of documents nobody is looking at.
    const view = await mount(READING, { onRenameEverywhere: () => Promise.resolve({ changed: [], failure: null }) })
    expect(view.text()).not.toContain('Remove')
  })

  it('re-reads the job when the open document changes its keywords under it', async () => {
    // Found by the 2026-09-11 walk: after ⌘Z took a merge back on the open document, the
    // board kept its old reading, and pressing the tree row again did nothing because the
    // row was already current. The open document is the one part of the job that can
    // change while the board shows, so its keyword list is the re-read trigger.
    let reads = 0
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    // One read function for every render, as the page hands the board one stable callback:
    // a fresh function per render would itself be a re-read, which is not what is tested.
    const onRead = () => {
      reads += 1
      return Promise.resolve(reads === 1 ? READING : READING.slice(1))
    }
    const render = (keywords: readonly string[]) =>
      act(async () => {
        root.render(<KeywordBoardView onRead={onRead} openDocumentKeywords={keywords} />)
        await Promise.resolve()
      })
    await render(['price', 'trust'])
    expect(reads).toBe(1)
    expect(host.textContent).toContain('price')
    // The same words again: the same key, no re-read.
    await render(['price', 'trust'])
    expect(reads).toBe(1)
    // A keyword gone from the open document: the board reads the job again.
    await render(['trust'])
    expect(reads).toBe(2)
    expect(host.querySelectorAll('.kb-group')).toHaveLength(1)
  })
})
