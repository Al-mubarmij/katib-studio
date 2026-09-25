/**
 * COMMENTS BESIDE THEIR WORDS, under typing (ADR 0237 C-4; ADR 0153).
 *
 * The margin reads its cards' places from the page's DOM, and a keystroke may cost it one
 * read of the section the key landed in and the sections after it — never a read of the
 * sections above, and never a render of anything when nothing moved. Checked on a real
 * mounted editor over a real provider, as `SmoothPage.integration.test.tsx` checks the
 * page's other costs: the words are measured through the page's own spans, and the only
 * place "was the studio re-rendered" is a fact is a mounted studio.
 */
import { act, StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import { TextSelection } from 'prosemirror-state'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage, type EditorCommandBridge } from '../EditorPage'
import { matchRanges } from '../canvas/find'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import type * as Positions from './commentPositions'
import { loadCardParts } from './CommentMargin'

// The page's own views, recorded as it builds them, so a test can type through one the
// way a writer's keys arrive (`SmoothPage.integration.test.tsx`'s idiom).
const views = vi.hoisted(() => [] as EditorView[])
vi.mock('prosemirror-view', async (importOriginal) => {
  const actual = await importOriginal<typeof ProseMirrorView>()
  class RecordedView extends actual.EditorView {
    constructor(...args: ConstructorParameters<typeof actual.EditorView>) {
      super(...args)
      views.push(this)
    }
  }
  return { ...actual, EditorView: RecordedView }
})
// How many times the margin laid its cards out: once per render of the lane.
const stacks = vi.hoisted(() => ({ built: 0 }))
vi.mock('./commentPositions', async (importOriginal) => {
  const actual = await importOriginal<typeof Positions>()
  return {
    ...actual,
    stackCards: (...args: Parameters<typeof actual.stackCards>) => {
      stacks.built += 1
      return actual.stackCards(...args)
    },
  }
})

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  save(document: StudioDocument): Promise<void> {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}
const noProjects: ProjectRepository = {
  list: () => Promise.resolve([] as Project[]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
let bridge: EditorCommandBridge | null = null
// Every element whose place was read, in order.
const measured: Element[] = []

function studio(): StudioValue {
  if (!latest) throw new Error('Studio was not mounted')
  return latest
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  measured.length = 0
  stacks.built = 0
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {})
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    measured.push(this)
    return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}) }
  })
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  bridge = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/** The page over a real provider; `strict` mounts it under Strict Mode, as `main.tsx` does. */
function mount(repository: Documents, options: { strict?: boolean } = {}) {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  const testStorage = createBrowserStorage({ documents: repository, projects: noProjects })
  const page = (
    <PreferencesProvider storage={testStorage}>
      <StudioProvider storage={testStorage}>
        <Probe />
        <EditorPage
          onCommandBridge={(next) => {
            bridge = next
          }}
        />
      </StudioProvider>
    </PreferencesProvider>
  )
  act(() => {
    root?.render(options.strict ? <StrictMode>{page}</StrictMode> : page)
  })
}

/** A script with two sections, a comment on the first's words, the cards placed. */
async function openTwoSectionsWithAComment(): Promise<{ first: string; second: string; commentId: string }> {
  mount(new Documents())
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().createDocument(format.id, DEFAULT_PROJECT_ID)
  })
  const first = studio().activeDocument!.sections[0]!.id
  act(() => studio().editSection(first, { body: 'A line worth a note.' }))
  act(() => bridge?.addSection())
  const second = bridge!.selectedSection!.id
  act(() => studio().editSection(second, { body: 'A second section, plain.' }))
  act(() => studio().addRangeComment(first, 2, 6, 'line'))
  const commentId = studio().activeDocument!.comments![0]!.id
  await cardPartsArrive()
  return { first, second, commentId }
}

/**
 * The card and the box are fetched on demand, the first time the margin has one to show
 * (`loadCardParts`); this waits for the same request the margin made, then for the margin
 * to answer it.
 */
async function cardPartsArrive(): Promise<void> {
  await act(async () => {
    await loadCardParts()
  })
  await settle()
}

/** Lets the page's MutationObserver deliver, and the margin answer it, inside act. */
async function settle(): Promise<void> {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

/** Types at the end of a section's words through the page's own view, as a key does. */
function typeAtEnd(sectionId: string, text: string) {
  const view = views.filter((one) => !one.isDestroyed).at(-1)
  if (!view) throw new Error('the page built no view')
  let at = -1
  view.state.doc.forEach((node, offset) => {
    if (node.type.name === 'section' && node.attrs.id === sectionId) at = offset + node.nodeSize - 2
  })
  if (at < 0) throw new Error(`no section ${sectionId}`)
  act(() => {
    view.dispatch(view.state.tr.insertText(text, at))
  })
}

const commentSpansMeasured = () => measured.filter((el) => el.hasAttribute('data-comment-id') && el.closest('.ProseMirror'))

/** Selects words of a section's body through the page's own view, as a drag does. */
function selectWords(sectionId: string, start: number, end: number) {
  const view = views.filter((one) => !one.isDestroyed).at(-1)
  if (!view) throw new Error('the page built no view')
  const range = matchRanges(view.state.doc, { sectionId, field: 'body', start, end })[0]
  if (!range) throw new Error('no such words')
  act(() => {
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, range.from, range.to)))
  })
}

/** Types into a field as the writer does: the text, and the caret at its end. */
function typeInto(field: HTMLTextAreaElement, value: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(field, value)
    field.setSelectionRange(value.length, value.length)
    field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
  })
}

const composerField = () => host?.querySelector<HTMLTextAreaElement>('.ed-comment-margin .ed-comment-compose textarea[aria-label="Comment"]') ?? null
const composerButton = (name: string) =>
  [...(host?.querySelectorAll<HTMLButtonElement>('.ed-comment-margin .ed-comment-compose button') ?? [])].find((button) => button.textContent === name) ?? null

describe('the card stands beside its words', () => {
  it('draws the card in the margin, placed from the words’ own span', async () => {
    const { commentId } = await openTwoSectionsWithAComment()
    const card = host?.querySelector(`.ed-comment-margin [data-comment-id="${commentId}"]`)
    expect(card).not.toBeNull()
    expect(card?.closest('.ed-comment-slot')?.classList.contains('is-unplaced')).toBe(false)
    // The words on the page carry the comment's id, which is how the card found them.
    expect(host?.querySelector(`.ProseMirror [data-comment-id="${commentId}"]`)).not.toBeNull()
    expect(commentSpansMeasured().length).toBeGreaterThan(0)
    // The scroller made room for the lane.
    expect(host?.querySelector('.ed-ms-scroll')?.getAttribute('data-comment-lane')).toBe('expand')
  })
})

describe('typing measures only what a transaction moved (ADR 0153)', () => {
  it('reads no comment above the section typed in, and renders the lane no more', async () => {
    const { second } = await openTwoSectionsWithAComment()
    measured.length = 0
    const laneRenders = stacks.built

    for (const letter of 'words') {
      typeAtEnd(second, letter)
      await settle()
    }
    expect(studio().activeDocument!.sections.find((section) => section.id === second)?.body).toContain('words')
    // The comment is in the first section; the keys landed in the second, below it.
    // Nothing above an edit moves, so its words were not read once.
    expect(commentSpansMeasured()).toEqual([])
    // Nothing changed for the lane, so it drew nothing again: no render of it, none of
    // the studio through it.
    expect(stacks.built).toBe(laneRenders)
  })

  it('reads the comment in the section typed in — the positive control', async () => {
    const { first, commentId } = await openTwoSectionsWithAComment()
    measured.length = 0

    typeAtEnd(first, '!')
    await settle()
    expect(studio().activeDocument!.sections.find((section) => section.id === first)?.body).toContain('!')
    expect(commentSpansMeasured().map((el) => el.getAttribute('data-comment-id'))).toContain(commentId)
  })

  it('lays the lane out again when a comment is added — the other positive control', async () => {
    const { second } = await openTwoSectionsWithAComment()
    const laneRenders = stacks.built
    act(() => studio().addRangeComment(second, 2, 8, 'second'))
    await settle()
    expect(host?.querySelectorAll('.ed-comment-margin .ed-comment')).toHaveLength(2)
    expect(stacks.built).toBeGreaterThan(laneRenders)
  })
})

describe('adding a comment (rows 1 to 8, Steps 1 and 2)', () => {
  it('opens the box beside the selected words with the caret in it; Comment posts and hands the caret back', async () => {
    const { second } = await openTwoSectionsWithAComment()
    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    const field = composerField()
    expect(field).not.toBeNull()
    expect(document.activeElement).toBe(field)
    // The box is placed, never left at the top of the lane, and not for one frame inert.
    const slot = field?.closest('.ed-comment-slot')
    expect(slot?.classList.contains('is-unplaced')).toBe(false)
    expect(slot?.hasAttribute('inert')).toBe(false)
    // Nothing to post yet.
    expect(composerButton('Comment')?.disabled).toBe(true)

    typeInto(field!, 'A note on the second.')
    expect(composerButton('Comment')?.disabled).toBe(false)
    act(() => composerButton('Comment')?.click())
    await settle()
    const comments = studio().activeDocument!.comments ?? []
    expect(comments).toHaveLength(2)
    expect(comments[1]).toMatchObject({ body: 'A note on the second.', anchor: { sectionId: second, start: 2, end: 8, quote: 'second' } })
    // The box closed, the card stands in its place, and the caret is back in the words.
    expect(composerField()).toBeNull()
    expect(host?.querySelector(`.ed-comment-margin .ed-comment[data-comment-id="${comments[1]!.id}"]`)).not.toBeNull()
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Manuscript')
  })

  it('Cancel closes the box and keeps nothing (row 8)', async () => {
    const { second } = await openTwoSectionsWithAComment()
    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    typeInto(composerField()!, 'Thrown away.')
    act(() => composerButton('Cancel')?.click())
    await settle()
    expect(composerField()).toBeNull()
    expect(studio().activeDocument!.comments ?? []).toHaveLength(1)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Manuscript')
    // Opened again on the same words, the box is empty: Cancel meant it.
    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    expect(composerField()?.value).toBe('')
  })

  it('Ctrl + Enter or ⌘ + Enter posts too (row 7)', async () => {
    const { second } = await openTwoSectionsWithAComment()
    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    const field = composerField()!
    typeInto(field, 'Posted from the keys.')
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true }))
    })
    await settle()
    expect((studio().activeDocument!.comments ?? []).map((comment) => comment.body)).toContain('Posted from the keys.')
    expect(composerField()).toBeNull()
  })

  it('opens with the cards shown again when they were hidden', async () => {
    const { second } = await openTwoSectionsWithAComment()
    act(() => bridge?.setCommentsView?.('hide'))
    expect(host?.querySelector('.ed-comment-margin')).toBeNull()
    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    expect(bridge?.commentsView).toBe('expand')
    expect(composerField()).not.toBeNull()
  })
})

/**
 * The browser check of 2026-09-25, night: a window of 1052 by 837 with the Navigator and the
 * Properties docks both open leaves the centre's scroller 487px wide, below
 * `EXPANDED_MIN_WIDTH`, so the lane is the minimized one. jsdom lays nothing out, so the
 * column's width is stubbed from what the stylesheets give it: the scroller's width, less the
 * room it keeps for the lane (`comments.css`: 300px expanded, 48px minimized), less the
 * column's own padding (`editor.css`, `.ed-column`: `--w-space-8`, 32px, on each side).
 */
describe('a centre too narrow for the cards (487px, both docks open)', () => {
  const LANE_ROOM: Record<string, number> = { expand: 300, minimize: 48 }
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get(this: HTMLElement) {
        if (this.classList.contains('ed-ms-scroll')) return 487
        if (this.classList.contains('ProseMirror')) {
          const lane = this.closest<HTMLElement>('.ed-ms-scroll')?.dataset.commentLane
          return 487 - (lane ? (LANE_ROOM[lane] ?? 0) : 0) - 2 * 32
        }
        return 0
      },
    })
  })
  afterEach(() => {
    delete (HTMLElement.prototype as { clientWidth?: unknown }).clientWidth
    delete (Range.prototype as { getClientRects?: unknown }).getClientRects
    delete (Range.prototype as { getBoundingClientRect?: unknown }).getBoundingClientRect
  })
  const column = () => host?.querySelector<HTMLElement>('.ProseMirror') ?? null
  /**
   * The line that holds the words, where the browser check measured it: its top at 443 in the
   * scroller's content, its bottom a line of the reading face lower. The page's spans report
   * it for a comment's words, and the page's view for chosen words (`coordsAtPos` reads a
   * range's rectangles, which jsdom does not draw).
   */
  const LINE = { top: 443, bottom: 467 }
  function wordsOnTheLine() {
    const box = (top: number, bottom: number) => ({ top, bottom, left: 0, right: 0, width: 0, height: bottom - top, x: 0, y: top, toJSON: () => ({}) })
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      measured.push(this)
      return this.hasAttribute('data-comment-id') && this.closest('.ProseMirror') ? box(LINE.top, LINE.bottom) : box(0, 0)
    })
    const chosen = { ...box(LINE.top, LINE.bottom), left: 100, right: 160, width: 60 }
    Object.defineProperty(Range.prototype, 'getClientRects', { configurable: true, value: () => [chosen] })
    Object.defineProperty(Range.prototype, 'getBoundingClientRect', { configurable: true, value: () => chosen })
  }
  const topOf = (slot: HTMLElement | null | undefined) => (slot ? Number.parseFloat(slot.style.insetBlockStart) : Number.NaN)

  it('opens the box for a new comment with the lane and the column as they were', async () => {
    const { second } = await openTwoSectionsWithAComment()
    const scroller = host?.querySelector<HTMLElement>('.ed-ms-scroll')
    expect(scroller?.dataset.commentLane).toBe('minimize')
    expect(column()?.clientWidth).toBe(375)

    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    const field = composerField()
    expect(field).not.toBeNull()
    expect(document.activeElement).toBe(field)
    // The page keeps its width: the lane stays minimized and the column is 375px still,
    // where the expanded lane left it 123px, a letter a line.
    expect(scroller?.dataset.commentLane).toBe('minimize')
    expect(host?.querySelector('.ed-comment-margin')?.getAttribute('data-view')).toBe('minimize')
    expect(column()?.clientWidth).toBe(375)
    // The box floats as a card opened from its icon does: held, in full, placed.
    const slot = field?.closest<HTMLElement>('.ed-comment-slot')
    expect(slot?.classList.contains('is-held')).toBe(true)
    expect(slot?.classList.contains('is-minimized')).toBe(false)
    expect(slot?.classList.contains('is-unplaced')).toBe(false)
    // The comment already on the page stays an icon beside its words.
    expect(host?.querySelector('.ed-comment-margin .ed-comment-icon')).not.toBeNull()

    // Posted, the page is as it was.
    typeInto(field!, 'A note in a narrow centre.')
    act(() => composerButton('Comment')?.click())
    await settle()
    expect(composerField()).toBeNull()
    expect(scroller?.dataset.commentLane).toBe('minimize')
    expect(column()?.clientWidth).toBe(375)
  })

  it('stands a card opened from its icon under the line that holds its words, never over them', async () => {
    wordsOnTheLine()
    const { commentId } = await openTwoSectionsWithAComment()
    // Minimized, the icon stands level with its words.
    const icon = host?.querySelector<HTMLButtonElement>('.ed-comment-margin .ed-comment-icon')
    expect(topOf(icon?.closest<HTMLElement>('.ed-comment-slot'))).toBe(LINE.top)

    act(() => icon?.click())
    await settle()
    const card = host?.querySelector<HTMLElement>(`.ed-comment-margin .ed-comment[data-comment-id="${commentId}"]`)
    const slot = card?.closest<HTMLElement>('.ed-comment-slot')
    expect(slot?.classList.contains('is-held')).toBe(true)
    // Floating over the page, it stands under the words' line, where it hides none of them.
    expect(topOf(slot)).toBeGreaterThan(LINE.bottom)
    expect(host?.querySelector<HTMLElement>('.ed-ms-scroll')?.dataset.commentLane).toBe('minimize')
    expect(column()?.clientWidth).toBe(375)
  })

  it('stands the box for a new comment under the line that holds the chosen words', async () => {
    wordsOnTheLine()
    const { second } = await openTwoSectionsWithAComment()
    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    const slot = composerField()?.closest<HTMLElement>('.ed-comment-slot')
    expect(slot?.classList.contains('is-unplaced')).toBe(false)
    expect(topOf(slot)).toBeGreaterThan(LINE.bottom)
  })
})

describe('View ▸ Comments', () => {
  it('starts expanded, minimizes to icons, hides with the fill, and comes back', async () => {
    const { commentId } = await openTwoSectionsWithAComment()
    expect(bridge?.commentsView).toBe('expand')

    act(() => bridge?.setCommentsView?.('minimize'))
    expect(bridge?.commentsView).toBe('minimize')
    expect(host?.querySelector('.ed-comment-margin .ed-comment')).toBeNull()
    expect(host?.querySelector('.ed-comment-margin .ed-comment-icon')).not.toBeNull()
    expect(host?.querySelector('.ed-ms-scroll')?.getAttribute('data-comment-lane')).toBe('minimize')

    act(() => bridge?.setCommentsView?.('hide'))
    expect(bridge?.commentsView).toBe('hide')
    expect(host?.querySelector('.ed-comment-margin')).toBeNull()
    expect(host?.querySelector('.pc-comment')).toBeNull()
    // Hiding the cards never touches the record (ADR 0019).
    expect(studio().activeDocument!.comments).toHaveLength(1)

    act(() => bridge?.setCommentsView?.('expand'))
    expect(bridge?.commentsView).toBe('expand')
    expect(host?.querySelector(`.ed-comment-margin .ed-comment[data-comment-id="${commentId}"]`)).not.toBeNull()
    expect(host?.querySelector('.pc-comment')).not.toBeNull()
  })

  it('View ▸ Marks ▸ None hides the comments too, and All brings them back at their last view', async () => {
    await openTwoSectionsWithAComment()
    act(() => bridge?.setCommentsView?.('minimize'))
    act(() => bridge?.setAllMarks(false))
    expect(bridge?.commentsView).toBe('hide')
    act(() => bridge?.setAllMarks(true))
    expect(bridge?.commentsView).toBe('minimize')
  })
})

describe('the words and the card light each other (row 9, row 10)', () => {
  it('a click on the words picks the card, and the words draw stronger', async () => {
    const { commentId } = await openTwoSectionsWithAComment()
    const span = host?.querySelector<HTMLElement>(`.ProseMirror [data-comment-id="${commentId}"]`)
    if (!span) throw new Error('the words carry no span')
    // jsdom cannot drive ProseMirror's mouse pipeline; the plugin's own `handleClick` prop
    // is called with the live click, as `canvas.dom.test.ts` calls it, so the event's
    // target is the span the pipeline would hand it.
    const view = views.filter((one) => !one.isDestroyed).at(-1)
    if (!view) throw new Error('the page built no view')
    let claimed: unknown = true
    span.addEventListener(
      'click',
      (event) => {
        claimed = view.someProp('handleClick', (f) => f(view, 0, event))
      },
      { once: true },
    )
    act(() => {
      span.click()
    })
    // Observed only: the caret still lands as on any words (ADR 0139).
    expect(claimed).toBeFalsy()
    const card = host?.querySelector<HTMLElement>(`.ed-comment-margin .ed-comment[data-comment-id="${commentId}"]`)
    expect(card?.classList.contains('is-picked')).toBe(true)
    expect(host?.querySelector('.ProseMirror .pc-comment.is-picked')).not.toBeNull()
  })

  it('focus landing in another card moves the light to it', async () => {
    const { second } = await openTwoSectionsWithAComment()
    act(() => studio().addRangeComment(second, 2, 8, 'second'))
    await settle()
    const other = studio().activeDocument!.comments![1]!.id
    const card = host?.querySelector<HTMLElement>(`.ed-comment-margin .ed-comment[data-comment-id="${other}"]`)
    act(() => card?.focus())
    expect(card?.classList.contains('is-picked')).toBe(true)
    expect(host?.querySelectorAll('.ed-comment-margin .ed-comment.is-picked')).toHaveLength(1)
  })
})

describe('the Reply field (row 20)', () => {
  it('stands under the picked card only', async () => {
    const { second, commentId } = await openTwoSectionsWithAComment()
    act(() => studio().addRangeComment(second, 2, 8, 'second'))
    await settle()
    expect(host?.querySelectorAll('.ed-comment-margin .ed-comment')).toHaveLength(2)
    expect(host?.querySelectorAll('.ed-comment-margin .ed-comment-reply-form')).toHaveLength(0)
    const card = host?.querySelector<HTMLElement>(`.ed-comment-margin .ed-comment[data-comment-id="${commentId}"]`)
    act(() => card?.focus())
    const forms = [...(host?.querySelectorAll<HTMLElement>('.ed-comment-margin .ed-comment-reply-form') ?? [])]
    expect(forms).toHaveLength(1)
    expect(forms[0]?.closest('.ed-comment')?.getAttribute('data-comment-id')).toBe(commentId)
  })
})

/**
 * ONE REPLY FIELD FOR ONE COMMENT (rows 20, 21 and 35). The comment has two homes on screen at
 * once, its card in the margin and its row in the Comments tab, and the record gives the
 * Reply field to each. It stands in the home the writer last picked the comment in; the
 * other shows the thread without it (the record's Differences row for rows 20, 21 and 35).
 */
describe('one Reply field for one comment (rows 20, 21 and 35)', () => {
  const propertiesTab = (name: string) =>
    [...(host?.querySelectorAll<HTMLButtonElement>('[aria-label="Properties"] [role="tab"]') ?? [])].find((button) => button.textContent === name) ?? null
  /** Where each Reply field on screen stands. */
  const replyFields = () =>
    [...(host?.querySelectorAll<HTMLElement>('.ed-comment-reply-form') ?? [])].map((form) =>
      form.closest('.ed-comment-margin') ? 'margin' : form.closest('.ed-comments-tab') ? 'tab' : 'elsewhere',
    )

  it('stands in the home the writer last picked the comment in, and in the card once the tab closes', async () => {
    const { commentId } = await openTwoSectionsWithAComment()
    act(() => propertiesTab('Comments')?.click())
    await lazyViewReady(() => host, `.ed-comments-rows .ed-comment[data-comment-id="${commentId}"]`)
    const row = host?.querySelector<HTMLElement>(`.ed-comments-rows .ed-comment[data-comment-id="${commentId}"]`)
    const card = host?.querySelector<HTMLElement>(`.ed-comment-margin .ed-comment[data-comment-id="${commentId}"]`)
    expect(replyFields()).toEqual([])

    // Picked in the tab: both homes light it, and only the tab's row holds the field.
    act(() => row?.focus())
    expect(row?.classList.contains('is-picked')).toBe(true)
    expect(card?.classList.contains('is-picked')).toBe(true)
    expect(replyFields()).toEqual(['tab'])

    // Picked on the page, the field moves to the card beside the words.
    act(() => card?.focus())
    expect(replyFields()).toEqual(['margin'])
    act(() => row?.focus())
    expect(replyFields()).toEqual(['tab'])

    // Another tab chosen, the list is gone, and the card holds the field again.
    act(() => propertiesTab('Inspector')?.click())
    expect(host?.querySelector('.ed-comments-tab')).toBeNull()
    expect(replyFields()).toEqual(['margin'])
  })
})

/**
 * The page as `main.tsx` opens it, under Strict Mode, with frames that wait for `frame()` as a
 * browser's wait for the next paint. The stub in `beforeEach` above runs a frame inside its
 * request, which is what hid the browser check of 2026-09-25: at 886px the lane minimizes, and
 * a comment posted from the box had no place until the window was resized.
 */
describe('the frames as a browser gives them (Strict Mode, a frame per paint)', () => {
  const frames = new Map<number, FrameRequestCallback>()
  let handles = 0
  /** The next paint: every frame requested so far runs, in order. */
  function frame() {
    const due = [...frames.values()]
    frames.clear()
    act(() => {
      for (const callback of due) callback(0)
    })
  }
  beforeEach(() => {
    frames.clear()
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      handles += 1
      frames.set(handles, callback)
      return handles
    })
    vi.stubGlobal('cancelAnimationFrame', (handle: number) => {
      frames.delete(handle)
    })
    // The centre at 886px, below `EXPANDED_MIN_WIDTH`: the lane minimizes on its own.
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList.contains('ed-ms-scroll') ? 886 : 0
      },
    })
  })
  afterEach(() => {
    delete (HTMLElement.prototype as { clientWidth?: unknown }).clientWidth
  })

  /** A page with one section of words, opened and painted once. */
  async function openAPage(): Promise<string> {
    mount(new Documents(), { strict: true })
    const format = listFormats()[0]
    if (!format) throw new Error('A format is required')
    await act(async () => {
      await studio().createDocument(format.id, DEFAULT_PROJECT_ID)
    })
    const first = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(first, { body: 'A line worth a note.' }))
    await settle()
    frame()
    return first
  }
  const slots = () => [...(host?.querySelectorAll<HTMLElement>('.ed-comment-margin .ed-comment-slot') ?? [])]
  const placed = (slot: HTMLElement | null | undefined) =>
    slot != null && !slot.classList.contains('is-unplaced') && !slot.hasAttribute('inert') && slot.style.insetBlockStart !== ''

  it('places the card posted from the box in the minimized lane, one paint later, with no resize', async () => {
    const first = await openAPage()
    expect(host?.querySelector('.ed-ms-scroll')?.getAttribute('data-comment-lane')).toBe('minimize')
    selectWords(first, 2, 6)
    act(() => bridge?.addComment?.())
    await cardPartsArrive()
    const field = composerField()
    expect(field).not.toBeNull()
    // The box is measured on the spot, so it stands placed before its first paint.
    expect(placed(field?.closest<HTMLElement>('.ed-comment-slot'))).toBe(true)

    typeInto(field!, 'A note on the line.')
    act(() => composerButton('Comment')?.click())
    const id = studio().activeDocument!.comments![0]!.id
    // The transaction after the post drew the words' span, as ProseMirror adds a mark.
    expect(host?.querySelector(`.ProseMirror [data-comment-id="${id}"]`)).not.toBeNull()
    // Comment closed the box: no field, no box, only the card's slot.
    expect(composerField()).toBeNull()
    expect(host?.querySelector('.ed-comment-margin .ed-comment-compose')).toBeNull()
    expect(slots()).toHaveLength(1)

    // One paint later the card stands beside its words. Nothing was resized: there is no
    // ResizeObserver here, and the lane is the minimized one still.
    await settle()
    frame()
    expect(placed(slots()[0])).toBe(true)
    expect(host?.querySelector('.ed-ms-scroll')?.getAttribute('data-comment-lane')).toBe('minimize')
    expect(slots()[0]?.querySelector('.ed-comment-icon')).not.toBeNull()
    // The caret went back to the words.
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Manuscript')
  })

  it('places a comment already on the page as the page opens', async () => {
    const first = await openAPage()
    act(() => studio().addRangeComment(first, 2, 6, 'line'))
    await settle()
    frame()
    expect(slots()).toHaveLength(1)
    expect(placed(slots()[0])).toBe(true)
  })
})
