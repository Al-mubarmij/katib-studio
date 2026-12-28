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
  createProject,
  type DocumentRepository,
  type DocumentSummary,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage, type EditorCommandBridge } from '../EditorPage'
import type { ContextMenuSeam } from '../ContextMenu'
import { bodyPointPosition, matchRanges } from '../canvas/find'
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
        projectId: document.projectId,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}
/** A project of the writer's own: the Notebook has a page of its own (ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })
const kept = new Map([[OWN.id, OWN]])
afterEach(() => void kept.set(OWN.id, OWN))
const oneProject: ProjectRepository = {
  list: () => Promise.resolve([...kept.values()]),
  save: (project) => Promise.resolve(void kept.set(project.id, project)),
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

/**
 * The page over a real provider; `strict` mounts it under Strict Mode, as `main.tsx` does, and
 * `contextMenu` hands it the shell's menus (the "@" menu's rows among them).
 */
function mount(repository: Documents, options: { strict?: boolean; contextMenu?: ContextMenuSeam } = {}) {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  const testStorage = createBrowserStorage({ documents: repository, projects: oneProject })
  const page = (
    <PreferencesProvider storage={testStorage}>
      <StudioProvider storage={testStorage}>
        <Probe />
        <EditorPage
          onCommandBridge={(next) => {
            bridge = next
          }}
          contextMenu={options.contextMenu}
        />
      </StudioProvider>
    </PreferencesProvider>
  )
  act(() => {
    root?.render(options.strict ? <StrictMode>{page}</StrictMode> : page)
  })
}

/** A script with two sections, a comment on the first's words, the cards placed. */
async function openTwoSectionsWithAComment(options: { contextMenu?: ContextMenuSeam } = {}): Promise<{ first: string; second: string; commentId: string }> {
  mount(new Documents(), options)
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary()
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

/**
 * Escape as a browser sends it: `keyCode` 27 as well as the key's name. ProseMirror reads the
 * code, and prevents the default of every Escape pressed in the writing (`captureKeyDown`), so
 * an event without it would miss what the page really hears.
 */
function pressEscape(el: Element | null | undefined) {
  if (!el) throw new Error('nothing to press Escape in')
  act(() => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }))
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

/**
 * THE CARDS FIT BESIDE THE COLUMN THE WRITER CHOSE (View ▸ Editor width), not beside a fixed
 * 960px. A centre of 1100px holds the Standard column (70ch, here 595px, and 32px of padding
 * each side) beside the 300px lane, but not the Wide one (90ch, 765px) and never Full (the
 * whole pane). jsdom has no stylesheet, so the column's computed cap is stubbed from the
 * `--ed-column` the page sets (`EDITOR_WIDTHS`), and the column's width from the room the lane
 * leaves it, as in the narrow centre above.
 */
describe('the cards fit beside the column the writer chose (View ▸ Editor width)', () => {
  const CENTRE = 1100
  const LANE_ROOM: Record<string, number> = { expand: 300, minimize: 48 }
  const CAP: Record<string, string> = { 'var(--w-reading-column)': '595px', '90ch': '765px', '100%': '100%' }
  const capOf = (el: Element) => CAP[(el.closest<HTMLElement>('[style*="--ed-column"]')?.style.getPropertyValue('--ed-column') ?? '').trim()] ?? ''
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get(this: HTMLElement) {
        if (this.classList.contains('ed-ms-scroll')) return CENTRE
        if (this.classList.contains('ProseMirror')) {
          const scroller = this.closest<HTMLElement>('.ed-ms-scroll')
          const lane = scroller?.dataset.commentLane
          const room = CENTRE - (lane ? (LANE_ROOM[lane] ?? 0) : 0) - 2 * 32
          const cap = Number.parseFloat(capOf(this))
          return Number.isFinite(cap) ? Math.min(cap, room) : room
        }
        return 0
      },
    })
    const computed = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element, pseudo?: string | null) => {
      const real = computed(el, pseudo)
      const overrides: Record<string, string> = el.classList.contains('ed-column')
        ? { maxInlineSize: capOf(el), paddingInlineStart: '32px', paddingInlineEnd: '32px' }
        : {}
      return new Proxy(real, {
        get(target, property) {
          if (typeof property === 'string' && property in overrides) return overrides[property]
          if (property === 'getPropertyValue') {
            return (name: string) => (name === '--ed-comment-lane' && el.classList.contains('ed-ms-scroll') ? '300px' : target.getPropertyValue(name))
          }
          const value: unknown = Reflect.get(target, property, target)
          return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(target) : value
        },
      })
    })
  })
  afterEach(() => {
    delete (HTMLElement.prototype as { clientWidth?: unknown }).clientWidth
  })
  const lane = () => host?.querySelector<HTMLElement>('.ed-ms-scroll')?.dataset.commentLane

  it('stands the cards beside a Standard column, and minimizes them beside a Wide or a Full one', async () => {
    await openTwoSectionsWithAComment()
    expect(bridge?.editorWidth).toBe('standard')
    expect(lane()).toBe('expand')

    act(() => bridge?.setEditorWidth('wide'))
    await settle()
    expect(lane()).toBe('minimize')
    expect(host?.querySelector('.ed-comment-margin .ed-comment-icon')).not.toBeNull()

    act(() => bridge?.setEditorWidth('full'))
    await settle()
    expect(lane()).toBe('minimize')

    act(() => bridge?.setEditorWidth('standard'))
    await settle()
    expect(lane()).toBe('expand')
  })

  it('opens the box for a new comment beside a Wide column with the lane and the column as they were', async () => {
    const { second } = await openTwoSectionsWithAComment()
    act(() => bridge?.setEditorWidth('wide'))
    await settle()
    const column = host?.querySelector<HTMLElement>('.ProseMirror')
    expect(column?.clientWidth).toBe(765)

    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await cardPartsArrive()
    expect(composerField()).not.toBeNull()
    expect(lane()).toBe('minimize')
    expect(column?.clientWidth).toBe(765)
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
 * TYPED WORDS ARE NEVER LOST (the record's Differences row for rows 5, 8, 20 and 21). What the
 * writer typed into the box for a new comment or a Reply field is the page's to keep: it moves
 * with the pick to the comment's other home, waits for the card when the card closes, and
 * Escape does not throw it away. Only Cancel, or posting, does.
 */
describe('typed words are never lost (rows 5, 8, 20 and 21)', () => {
  const propertiesTab = (name: string) =>
    [...(host?.querySelectorAll<HTMLButtonElement>('[aria-label="Properties"] [role="tab"]') ?? [])].find((button) => button.textContent === name) ?? null
  const replyField = (home: '.ed-comment-margin' | '.ed-comments-tab') => host?.querySelector<HTMLTextAreaElement>(`${home} .ed-comment-reply-form textarea`) ?? null

  it('moves a half-typed reply with the pick from the Comments tab to the card beside the words, and back', async () => {
    const { commentId } = await openTwoSectionsWithAComment()
    act(() => propertiesTab('Comments')?.click())
    await lazyViewReady(() => host, `.ed-comments-rows .ed-comment[data-comment-id="${commentId}"]`)
    const row = host?.querySelector<HTMLElement>(`.ed-comments-rows .ed-comment[data-comment-id="${commentId}"]`)
    const card = host?.querySelector<HTMLElement>(`.ed-comment-margin .ed-comment[data-comment-id="${commentId}"]`)

    act(() => row?.focus())
    typeInto(replyField('.ed-comments-tab')!, 'Half a reply')
    act(() => card?.focus())
    expect(replyField('.ed-comments-tab')).toBeNull()
    expect(replyField('.ed-comment-margin')?.value).toBe('Half a reply')
    act(() => row?.focus())
    expect(replyField('.ed-comments-tab')?.value).toBe('Half a reply')
  })

  it('keeps a half-typed reply for its card while another is picked, and gives it back', async () => {
    const { second, commentId } = await openTwoSectionsWithAComment()
    act(() => studio().addRangeComment(second, 2, 8, 'second'))
    await settle()
    const other = studio().activeDocument!.comments![1]!.id
    const cardOf = (id: string) => host?.querySelector<HTMLElement>(`.ed-comment-margin .ed-comment[data-comment-id="${id}"]`)

    act(() => cardOf(commentId)?.focus())
    typeInto(replyField('.ed-comment-margin')!, 'Not lost')
    act(() => cardOf(other)?.focus())
    expect(cardOf(other)?.querySelector<HTMLTextAreaElement>('.ed-comment-reply-form textarea')?.value).toBe('')
    act(() => cardOf(commentId)?.focus())
    expect(cardOf(commentId)?.querySelector<HTMLTextAreaElement>('.ed-comment-reply-form textarea')?.value).toBe('Not lost')
  })

  it('keeps the box for a new comment, and its words, on Escape; an empty box closes on it', async () => {
    const { second } = await openTwoSectionsWithAComment()
    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    typeInto(composerField()!, 'Worth keeping')
    pressEscape(composerField())
    await settle()
    expect(composerField()?.value).toBe('Worth keeping')

    // Emptied, the box closes on Escape as before.
    typeInto(composerField()!, '')
    pressEscape(composerField())
    await settle()
    expect(composerField()).toBeNull()
  })
})

/**
 * A PICKED COMMENT LETS GO (the record's Differences row for rows 9, 10, 35 and 38). One rule for
 * every home a comment has: a press anywhere that is not its words or its card, the caret moved
 * out of its words, or Escape from the writing, the card or its row in the Comments tab. A card
 * opened from its icon closes back to it; Escape hands the keyboard back to the icon, the row or
 * the writing it came from. A caret moved into a comment's words picks it. A Reply field holding
 * typed words keeps its card until Reply or Cancel, and an empty box for a new comment closes on
 * a press away (the Differences row for rows 5, 8, 20 and 21).
 */
describe('a picked comment lets go (rows 9, 10, 35 and 38)', () => {
  // jsdom lays nothing out and has no `elementFromPoint`: the engine's own mouse-down asks
  // where the pointer is and is told nowhere, so a press in the writing moves no caret here,
  // and the press alone is what is checked.
  beforeEach(() => {
    Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => null })
  })
  afterEach(() => {
    delete (document as { elementFromPoint?: unknown }).elementFromPoint
  })
  const propertiesTab = (name: string) =>
    [...(host?.querySelectorAll<HTMLButtonElement>('[aria-label="Properties"] [role="tab"]') ?? [])].find((button) => button.textContent === name) ?? null
  const cardOf = (id: string) => host?.querySelector<HTMLElement>(`.ed-comment-margin .ed-comment[data-comment-id="${id}"]`) ?? null
  const iconOf = (id: string) => host?.querySelector<HTMLElement>(`.ed-comment-margin .ed-comment-icon[data-comment-id="${id}"]`) ?? null
  const rowOf = (id: string) => host?.querySelector<HTMLElement>(`.ed-comments-rows .ed-comment[data-comment-id="${id}"]`) ?? null
  const wordsOf = (id: string) => host?.querySelector<HTMLElement>(`.ProseMirror [data-comment-id="${id}"]`) ?? null
  const writing = () => host?.querySelector<HTMLElement>('.ProseMirror') ?? null
  const picked = () => [...(host?.querySelectorAll<HTMLElement>('.ed-comment.is-picked') ?? [])].map((el) => el.getAttribute('data-comment-id'))
  const replyField = () => host?.querySelector<HTMLTextAreaElement>('.ed-comment-margin .ed-comment-reply-form textarea') ?? null
  const replyButton = (name: string) =>
    [...(host?.querySelectorAll<HTMLButtonElement>('.ed-comment-margin .ed-comment-reply-form button') ?? [])].find((button) => button.textContent === name) ?? null
  const press = (el: Element | null | undefined) => {
    if (!el) throw new Error('nothing to press')
    act(() => {
      el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
  }
  const escape = pressEscape
  /** The writer's caret, put at a body offset with the keyboard in the writing, as an arrow key does. */
  function caretAt(sectionId: string, offset: number) {
    const view = views.filter((one) => !one.isDestroyed).at(-1)
    if (!view) throw new Error('the page built no view')
    const at = bodyPointPosition(view.state.doc, sectionId, offset)
    if (at === null) throw new Error('no such place')
    act(() => {
      view.focus()
      view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at)))
    })
  }

  it('closes a card opened from its icon back to it on a press away, and keeps it for a press on itself or its words', async () => {
    const { second, commentId } = await openTwoSectionsWithAComment()
    act(() => bridge?.setCommentsView?.('minimize'))
    act(() => iconOf(commentId)?.click())
    await settle()
    expect(cardOf(commentId)).not.toBeNull()

    press(cardOf(commentId)?.querySelector('.ed-comment-text'))
    press(wordsOf(commentId))
    expect(cardOf(commentId)).not.toBeNull()

    press(host?.querySelector(`.ProseMirror [data-section-id="${second}"] .pc-para`))
    expect(cardOf(commentId)).toBeNull()
    expect(iconOf(commentId)).not.toBeNull()
  })

  it('picks a comment when the caret moves into its words, and lets go when it moves out', async () => {
    const { first, commentId } = await openTwoSectionsWithAComment()
    caretAt(first, 4)
    expect(picked()).toEqual([commentId])
    expect(host?.querySelector('.ProseMirror .pc-comment.is-picked')).not.toBeNull()
    // Along the words, the pick holds.
    caretAt(first, 5)
    expect(picked()).toEqual([commentId])

    caretAt(first, 12)
    expect(picked()).toEqual([])
    expect(host?.querySelector('.ProseMirror .pc-comment.is-picked')).toBeNull()
  })

  it('lets go on Escape in the writing, and the caret stays where it was', async () => {
    const { first, commentId } = await openTwoSectionsWithAComment()
    // The caret put in the words, and the words clicked, as a press on them does: the engine's
    // own click prop is handed the live click (the idiom of 'a click on the words picks the card').
    caretAt(first, 4)
    const view = views.filter((one) => !one.isDestroyed).at(-1)!
    const span = wordsOf(commentId)!
    span.addEventListener('click', (event) => view.someProp('handleClick', (f) => f(view, 0, event)), { once: true })
    act(() => span.click())
    expect(picked()).toEqual([commentId])
    escape(writing())
    expect(picked()).toEqual([])
    expect(document.activeElement).toBe(writing())
  })

  it('lets go on Escape in a card, and hands the keyboard back to the icon it was opened from', async () => {
    const { commentId } = await openTwoSectionsWithAComment()
    act(() => bridge?.setCommentsView?.('minimize'))
    act(() => iconOf(commentId)?.click())
    await settle()
    // The icon gives way to the card, and the keyboard goes into it.
    expect(document.activeElement).toBe(cardOf(commentId))
    escape(document.activeElement)
    expect(cardOf(commentId)).toBeNull()
    expect(document.activeElement).toBe(iconOf(commentId))
  })

  it('lets go on Escape in a card picked from the writing, and hands the keyboard back to the writing', async () => {
    const { first, commentId } = await openTwoSectionsWithAComment()
    caretAt(first, 4)
    act(() => cardOf(commentId)?.focus())
    escape(cardOf(commentId))
    expect(picked()).toEqual([])
    expect(document.activeElement).toBe(writing())
  })

  it('lets go on Escape in a row of the Comments tab, and leaves the keyboard on the row', async () => {
    const { commentId } = await openTwoSectionsWithAComment()
    act(() => propertiesTab('Comments')?.click())
    await lazyViewReady(() => host, `.ed-comments-rows .ed-comment[data-comment-id="${commentId}"]`)
    act(() => rowOf(commentId)?.focus())
    expect(rowOf(commentId)?.classList.contains('is-picked')).toBe(true)

    escape(rowOf(commentId))
    expect(rowOf(commentId)?.classList.contains('is-picked')).toBe(false)
    expect(cardOf(commentId)?.classList.contains('is-picked')).toBe(false)
    expect(document.activeElement).toBe(rowOf(commentId))
  })

  it('keeps a card whose Reply field holds typed words through a press away, a caret move and Escape; Cancel throws them away and lets go', async () => {
    const { second, commentId } = await openTwoSectionsWithAComment()
    act(() => cardOf(commentId)?.focus())
    typeInto(replyField()!, 'Half a reply')

    press(document.body)
    caretAt(second, 3)
    escape(replyField())
    expect(picked()).toEqual([commentId])
    expect(replyField()?.value).toBe('Half a reply')

    act(() => replyButton('Cancel')?.click())
    expect(picked()).toEqual([])
    expect(replyField()).toBeNull()
    // Nothing of it waits for the card.
    act(() => cardOf(commentId)?.focus())
    expect(replyField()?.value).toBe('')
  })

  it('closes an empty box for a new comment on a press away; one holding words stays', async () => {
    const { second } = await openTwoSectionsWithAComment()
    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    press(composerField())
    expect(composerField()).not.toBeNull()
    press(document.body)
    expect(composerField()).toBeNull()

    selectWords(second, 2, 8)
    act(() => bridge?.addComment?.())
    await settle()
    typeInto(composerField()!, 'Worth keeping')
    press(document.body)
    expect(composerField()?.value).toBe('Worth keeping')
  })
  /**
   * ESCAPE IN THE WRITING, AS A BROWSER SENDS IT (C-4 round 5). ProseMirror prevents the default
   * of every Escape pressed in the writing, answered or not, so the page's listeners ask
   * `keyAnswered` (`shared/answeredKeys.ts`) and the canvas marks the Escape none of its props
   * answered. Every key here goes through the page's own view with `keyCode` 27.
   */
  describe('Escape in the writing, as a browser sends it', () => {
    const findBar = () => host?.querySelector('.ed-find') ?? null
    const atMenu = () => document.body.querySelector('.at-menu')
    async function openFind() {
      act(() => bridge?.findReplace())
      await lazyViewReady(() => host, '.ed-find')
    }
    // `coordsAtPos` reads a range's rectangles, which jsdom does not draw; the "@" menu opens
    // only where it has a caret to hang from.
    beforeEach(() => {
      const rect = { top: 443, bottom: 467, left: 100, right: 101, width: 1, height: 24, x: 100, y: 443, toJSON: () => ({}) }
      Object.defineProperty(Range.prototype, 'getClientRects', { configurable: true, value: () => [rect] })
      Object.defineProperty(Range.prototype, 'getBoundingClientRect', { configurable: true, value: () => rect })
    })
    afterEach(() => {
      delete (Range.prototype as { getClientRects?: unknown }).getClientRects
      delete (Range.prototype as { getBoundingClientRect?: unknown }).getBoundingClientRect
    })

    it('lets go of a picked comment, and the caret stays in the writing', async () => {
      const { first, commentId } = await openTwoSectionsWithAComment()
      caretAt(first, 4)
      expect(picked()).toEqual([commentId])
      escape(writing())
      expect(picked()).toEqual([])
      expect(document.activeElement).toBe(writing())
    })

    it('closes the Find bar', async () => {
      const { second } = await openTwoSectionsWithAComment()
      await openFind()
      caretAt(second, 3)
      escape(writing())
      expect(findBar()).toBeNull()
    })

    it('with a comment picked and Find open, lets go of the comment first and closes the bar second', async () => {
      const { first, commentId } = await openTwoSectionsWithAComment()
      await openFind()
      caretAt(first, 4)
      expect(picked()).toEqual([commentId])

      escape(writing())
      expect(picked()).toEqual([])
      expect(findBar()).not.toBeNull()
      escape(writing())
      expect(findBar()).toBeNull()
    })

    it('with the "@" menu open, closes the menu and nothing else', async () => {
      const menus = { label: 'Sources and actions', items: [{ kind: 'action' as const, id: 'edit.addBreathMark', label: 'Add breath mark', run: () => {} }] }
      const contextMenu: ContextMenuSeam = {
        build: () => menus,
        buildToolbarOverflow: () => menus,
        buildAtMenu: () => menus,
        buildSlashMenu: () => menus,
        entryActIds: [],
        selectedSectionId: null,
        selectedMaterialId: null,
      }
      const { first, commentId } = await openTwoSectionsWithAComment({ contextMenu })
      await openFind()
      caretAt(first, 4)
      // At the words' first edge, still in them, where "@" opens a menu (a word start).
      caretAt(first, 2)
      expect(picked()).toEqual([commentId])
      const view = views.filter((one) => !one.isDestroyed).at(-1)!
      act(() => {
        const { from, to } = view.state.selection
        view.someProp('handleTextInput', (f) => f(view, from, to, '@', () => view.state.tr.insertText('@', from, to)))
      })
      // The menu is fetched with the first character that opens one.
      for (let n = 0; n < 100 && !atMenu(); n += 1) await settle()
      expect(atMenu()).not.toBeNull()

      escape(writing())
      expect(atMenu()).toBeNull()
      expect(picked()).toEqual([commentId])
      expect(findBar()).not.toBeNull()
    })

    it('keeps a card whose Reply field holds typed words, and the key goes on to close the Find bar', async () => {
      const { commentId } = await openTwoSectionsWithAComment()
      await openFind()
      act(() => cardOf(commentId)?.focus())
      typeInto(replyField()!, 'Half a reply')
      const view = views.filter((one) => !one.isDestroyed).at(-1)!
      act(() => view.focus())

      escape(writing())
      expect(picked()).toEqual([commentId])
      expect(replyField()?.value).toBe('Half a reply')
      expect(findBar()).toBeNull()
    })
  })
  /**
   * A PRESS LANDS WHERE IT IS PRESSED (C-4 round 5). Each press here is sent as a browser sends
   * it, mousedown, mouseup, click, with the browser's own default in between: focus to what
   * the press landed in, unless the page prevented it, and in the writing the browser's caret
   * at the point, which the engine reads from a `selectionchange` that can arrive after the
   * click. jsdom has no layout, so the engine's `posAtCoords` answers with the point.
   */
  describe('a press lands where it is pressed', () => {
    const focusable = '[tabindex], button, a[href], input, textarea, select, [contenteditable="true"]'
    const pageView = () => views.filter((one) => !one.isDestroyed).at(-1)!
    /**
     * A browser's click on `el`; `caret` is where the browser puts its own caret, in the writing.
     * `chord` holds Ctrl: jsdom is not a Mac to the engine, so Ctrl is both the studio's open
     * chord and the engine's own select-the-node modifier here, as ⌘ is on a Mac.
     */
    function browserClick(el: Element | null | undefined, options: { caret?: number; chord?: boolean } = {}) {
      if (!el) throw new Error('nothing to click')
      const init = { bubbles: true, cancelable: true, button: 0, detail: 1, clientX: 120, clientY: 450, ctrlKey: options.chord ?? false }
      const view = pageView()
      const posAtCoords = view.posAtCoords.bind(view)
      if (options.caret !== undefined) {
        const pos = options.caret
        // `inside` is the block the point stands in, as the engine reports it: a ⌘-click
        // the handlers leave unclaimed selects that block (CX-1).
        const inside = view.state.doc.resolve(pos).before()
        view.posAtCoords = () => ({ pos, inside })
      }
      const down = new MouseEvent('mousedown', init)
      act(() => {
        el.dispatchEvent(down)
      })
      if (!down.defaultPrevented) {
        act(() => {
          el.closest<HTMLElement>(focusable)?.focus()
          if (options.caret !== undefined) {
            const at = view.domAtPos(options.caret)
            document.getSelection()?.collapse(at.node, at.offset)
          }
        })
      }
      act(() => {
        el.dispatchEvent(new MouseEvent('mouseup', init))
        el.dispatchEvent(new MouseEvent('click', init))
      })
      // The browser's word on its own caret, after the click.
      act(() => {
        document.dispatchEvent(new Event('selectionchange'))
      })
      view.posAtCoords = posAtCoords
      return down
    }
    const bodyPos = (sectionId: string, offset: number) => bodyPointPosition(pageView().state.doc, sectionId, offset)!

    it.each([
      ['in the expanded lane', 'expand'],
      ['in the minimized lane', 'minimize'],
      ['with the Comments tab open', 'tab'],
      ['on a ⌘-click (Ctrl off a Mac), which opens the comment', 'open'],
    ] as const)('puts the caret where a click on a comment’s words lands, %s', async (_name, how) => {
      const { first, second, commentId } = await openTwoSectionsWithAComment()
      if (how === 'minimize') act(() => bridge?.setCommentsView?.('minimize'))
      if (how === 'tab') {
        act(() => propertiesTab('Comments')?.click())
        await lazyViewReady(() => host, `.ed-comments-rows .ed-comment[data-comment-id="${commentId}"]`)
      }
      caretAt(second, 3)
      const at = bodyPos(first, 4)
      browserClick(wordsOf(commentId), { caret: at, chord: how === 'open' })
      await settle()

      const view = pageView()
      expect(view.state.selection.empty).toBe(true)
      expect(view.state.selection.head).toBe(at)
      const dom = document.getSelection()!
      expect(view.posAtDOM(dom.focusNode!, dom.focusOffset)).toBe(at)
      // And the click still did what it asks for: the comment is picked.
      expect(host?.querySelector('.ProseMirror .pc-comment.is-picked')).not.toBeNull()
    })

    it('puts the caret where a click on plain words lands — the control', async () => {
      const { second } = await openTwoSectionsWithAComment()
      caretAt(second, 3)
      const at = bodyPos(second, 10)
      browserClick(host?.querySelector(`.ProseMirror [data-section-id="${second}"] .pc-para`), { caret: at })
      expect(pageView().state.selection.head).toBe(at)
    })

    it('picks a card in the lane at a press on its text, with its Reply field, and leaves the caret alone', async () => {
      const { second, commentId } = await openTwoSectionsWithAComment()
      caretAt(second, 3)
      const caret = pageView().state.selection.head
      const down = browserClick(cardOf(commentId)?.querySelector('.ed-comment-text'))
      expect(down.defaultPrevented).toBe(false)
      expect(picked()).toEqual([commentId])
      expect(replyField()).not.toBeNull()
      expect(cardOf(commentId)?.contains(document.activeElement)).toBe(true)
      expect(pageView().state.selection.head).toBe(caret)
    })

    it('keeps a card opened from its icon at a press on its text, with its Reply field', async () => {
      const { commentId } = await openTwoSectionsWithAComment()
      act(() => bridge?.setCommentsView?.('minimize'))
      browserClick(iconOf(commentId))
      await settle()
      expect(cardOf(commentId)).not.toBeNull()

      const down = browserClick(cardOf(commentId)?.querySelector('.ed-comment-text'))
      expect(down.defaultPrevented).toBe(false)
      expect(cardOf(commentId)).not.toBeNull()
      expect(picked()).toEqual([commentId])
      expect(replyField()).not.toBeNull()
      expect(cardOf(commentId)?.contains(document.activeElement)).toBe(true)
    })

    it('still gives the caret to a press on the page’s own empty areas', async () => {
      await openTwoSectionsWithAComment()
      for (const gap of [host?.querySelector('.ed-column'), host?.querySelector('.ed-ms-scroll')]) {
        act(() => (document.activeElement as HTMLElement | null)?.blur())
        const down = browserClick(gap)
        expect(down.defaultPrevented).toBe(true)
        expect(document.activeElement).toBe(writing())
      }
    })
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
      await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary()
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
