/**
 * COMMENTS ON A PHONE (ADR 0247 P2B; the phone design's §6.11, mocks 20, 21 and 22), in a
 * writer's own project on a real `StudioProvider` over the browser door, as the desk's
 * `CommentsTab.test.tsx` mounts its list: the list's rows and its "All types" filter, a thread
 * pushed inside the sheet with Back, Resolve and Re-open kept on screen, Previous and Next in
 * page order, a reply posted from the field at the thread's foot, and the box for a new comment
 * with Cancel and Comment. The page's scroll to the words and the keyboard are measured in a
 * real browser (`e2e/phone-comments.spec.ts`), and so are the roles, which need a shared project.
 */
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import { DEFAULT_PROJECT_ID, type DocumentRepository, type DocumentSummary, type Project, type ProjectRepository, type RangeComment, type StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { expectAxeClean } from '@/testA11y'
import type { CanvasBodySelection } from '@/pages/editor/canvas/useProseCanvas'
import { CommentDraftsContext, createCommentDrafts } from '@/pages/editor/comments/commentDrafts'
import { PhoneComments, inPageOrder, scrollToShow, type PhoneCommentsAt } from './commentsSheet'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {})
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  document.body.innerHTML = ''
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([...this.docs.values()].map((doc) => ({ id: doc.id, title: doc.title, formatId: doc.formatId, status: doc.status, updatedAt: doc.updatedAt, wordCount: 0 })))
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

const noProjects: ProjectRepository = {
  list: () => Promise.resolve([] as Project[]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

function setTextareaValue(field: HTMLTextAreaElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!
  descriptor.set!.call(field, value)
  field.setSelectionRange(value.length, value.length)
  field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
}

async function flush() {
  await act(async () => {
    await Promise.resolve()
  })
}

/**
 * Three comments on "alpha beta gamma", written in the order third, first, second, so the
 * list's order (newest first) and the page's order differ; the one on "alpha" resolved.
 */
async function mount(start: PhoneCommentsAt | null = { page: 'list' }) {
  let latest: StudioValue | null = null
  const calls = { compose: vi.fn(), cancel: vi.fn(), close: vi.fn() }
  let goTo: (at: PhoneCommentsAt | null) => void = () => {}
  function Harness() {
    const studio = useStudio()
    latest = studio
    const [at, setAt] = useState<PhoneCommentsAt | null>(start)
    goTo = setAt
    const doc = studio.activeDocument
    if (!doc || !at) return null
    return (
      <PhoneComments
        at={at}
        comments={doc.comments ?? []}
        order={doc.sections.map((section) => section.id)}
        measure={() => null}
        linkTo={() => null}
        onShowList={() => setAt({ page: 'list' })}
        onShowThread={(id) => setAt({ page: 'thread', id })}
        onClose={() => {
          calls.close()
          setAt(null)
        }}
        onCompose={(selection, text) => {
          calls.compose(selection, text)
          setAt(null)
        }}
        onCancelCompose={(selection) => {
          calls.cancel(selection)
          setAt(null)
        }}
      />
    )
  }
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const storage = createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })
  // The page's one store of drafts, as EditorPage provides it.
  const drafts = createCommentDrafts()
  act(() =>
    root?.render(
      <StudioProvider storage={storage}>
        <CommentDraftsContext.Provider value={drafts}>
          <Harness />
        </CommentDraftsContext.Provider>
      </StudioProvider>,
    ),
  )
  const studio = (): StudioValue => latest!
  await act(async () => {
    await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID)
  })
  const sectionId = studio().activeDocument!.sections[0]!.id
  act(() => studio().editSection(sectionId, { body: 'alpha beta gamma' }))
  act(() => studio().addRangeComment(sectionId, 11, 16, 'on gamma'))
  await new Promise((done) => setTimeout(done, 2))
  act(() => studio().addRangeComment(sectionId, 0, 5, 'on alpha, resolved'))
  await new Promise((done) => setTimeout(done, 2))
  act(() => studio().addRangeComment(sectionId, 6, 10, 'on beta'))
  const alpha = studio().activeDocument!.comments!.find((comment) => comment.body === 'on alpha, resolved')!
  act(() => studio().resolveRangeComment(alpha.id))
  await flush()
  const byBody = (body: string) => studio().activeDocument!.comments!.find((comment) => comment.body === body)!
  return { studio, sectionId, calls, byBody, goTo: (at: PhoneCommentsAt | null) => act(() => goTo(at)) }
}

const sheet = () => document.querySelector<HTMLElement>('.phone-comments-sheet')
const title = () => sheet()?.querySelector('.phone-sheet__title')?.textContent ?? null
const button = (name: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.getAttribute('aria-label') === name || b.textContent?.trim() === name) ?? null
const rowTexts = () => [...document.querySelectorAll<HTMLElement>('.phone-comments-row__text')].map((el) => el.textContent)
const shownText = () => document.querySelector('.phone-comment-card .ed-comment-text')?.textContent ?? null
const press = (target: HTMLElement | null) => {
  expect(target).not.toBeNull()
  act(() => target!.click())
}

describe('the order Previous and Next walk, and how far the page moves', () => {
  const comment = (id: string, sectionId: string, start: number, createdAt: string): RangeComment =>
    ({ id, body: id, createdAt, state: 'open', anchor: { sectionId, start, end: start + 1, quote: 'x', prefix: '', suffix: '', state: 'attached' } }) as RangeComment

  it('walks by the section’s place, then where the words start, then when each was written', () => {
    const comments = [comment('b2', 'b', 0, '2026-09-27T10:00:00Z'), comment('a9', 'a', 9, '2026-09-27T09:00:00Z'), comment('a1', 'a', 1, '2026-09-27T11:00:00Z'), comment('a1-older', 'a', 1, '2026-09-27T08:00:00Z')]
    expect(inPageOrder(comments, ['a', 'b']).map((c) => c.id)).toEqual(['a1-older', 'a1', 'a9', 'b2'])
    // A section no longer on the page goes last.
    expect(inPageOrder(comments, ['b']).map((c) => c.id)[0]).toBe('b2')
  })

  it('moves nothing when the words already stand between the bar and the sheet, and only as far as it must when they do not', () => {
    const room = { top: 100, bottom: 500 }
    expect(scrollToShow({ top: 200, bottom: 230 }, room)).toBe(0)
    // Under the sheet: up until their foot is a gap above its edge.
    expect(scrollToShow({ top: 600, bottom: 630 }, room)).toBe(630 - 484)
    // Above the bar: down until their top is a gap under it.
    expect(scrollToShow({ top: 20, bottom: 50 }, room)).toBe(20 - 116)
    // Taller than the room: their top under the bar.
    expect(scrollToShow({ top: 300, bottom: 900 }, room)).toBe(300 - 116)
  })
})

describe('the Comments sheet on a phone (mock 20)', () => {
  it('lists every comment newest first, each with its time, its text and its words in quotes, and no All comments / For you in a writer’s own project', async () => {
    await mount()
    expect(title()).toBe('Comments')
    expect(rowTexts()).toEqual(['on beta', 'on alpha, resolved', 'on gamma'])
    const first = document.querySelector('.phone-comments-row')!
    expect(first.querySelector('.phone-comments-row__quote')?.textContent).toBe('beta')
    expect(first.querySelector('.phone-comments-row__who')?.textContent).not.toBe('')
    // A settled one says so in its row, since the list keeps it.
    expect([...document.querySelectorAll('.phone-comments-row__who')].map((who) => who.textContent?.endsWith('Resolved'))).toEqual([false, true, false])
    expect(document.querySelector('[role="tablist"]')).toBeNull()
    await expectAxeClean(document.body)
  })

  it('narrows to the resolved from "All types"', async () => {
    await mount()
    press(button('All types'))
    const resolved = [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitemcheckbox"]')].find((row) => row.textContent?.includes('Resolved'))
    press(resolved ?? null)
    expect(rowTexts()).toEqual(['on alpha, resolved'])
    expect(button('Resolved')?.getAttribute('aria-haspopup')).toBe('menu')
  })
})

describe('a thread on a phone (mock 21)', () => {
  it('opens from its row inside the same sheet, with Back to the list, and Previous and Next in page order', async () => {
    await mount()
    press(button('on beta') ?? [...document.querySelectorAll<HTMLButtonElement>('.phone-comments-row__main')][0]!)
    expect(title()).toBe('Comment')
    expect(shownText()).toBe('on beta')
    expect(button('Resolve')).not.toBeNull()
    // The page reads alpha, beta, gamma.
    press(button('Previous'))
    expect(shownText()).toBe('on alpha, resolved')
    expect(button('Previous')?.getAttribute('aria-disabled')).toBe('true')
    press(button('Next'))
    press(button('Next'))
    expect(shownText()).toBe('on gamma')
    expect(button('Next')?.getAttribute('aria-disabled')).toBe('true')
    await expectAxeClean(document.body)
    press(button('Back to Comments'))
    expect(title()).toBe('Comments')
  })

  it('keeps a thread on screen once it is resolved, with Re-open, and opens it again', async () => {
    const { studio, byBody, goTo } = await mount()
    goTo({ page: 'thread', id: byBody('on gamma').id })
    press(button('Resolve'))
    expect(studio().activeDocument!.comments!.find((c) => c.body === 'on gamma')!.state).toBe('resolved')
    expect(shownText()).toBe('on gamma')
    expect(button('Resolve')).toBeNull()
    press(button('Re-open'))
    expect(studio().activeDocument!.comments!.find((c) => c.body === 'on gamma')!.state).toBe('open')
    expect(button('Resolve')).not.toBeNull()
  })

  it('posts a reply from the field at its foot, and a resolved thread takes none', async () => {
    const { studio, byBody, goTo } = await mount()
    goTo({ page: 'thread', id: byBody('on beta').id })
    const field = document.querySelector<HTMLTextAreaElement>('textarea[aria-label="Reply"]')!
    expect(field.placeholder).toBe('Reply')
    act(() => field.focus())
    act(() => setTextareaValue(field, 'a reply from the phone'))
    press(document.querySelector<HTMLButtonElement>('.phone-comment-card__post'))
    expect(studio().activeDocument!.comments!.find((c) => c.body === 'on beta')!.replies?.map((reply) => reply.body)).toEqual(['a reply from the phone'])
    expect([...document.querySelectorAll('.phone-comment-card .ed-comment-reply .ed-comment-text')].map((el) => el.textContent)).toEqual(['a reply from the phone'])
    goTo({ page: 'thread', id: byBody('on alpha, resolved').id })
    expect(document.querySelector('textarea[aria-label="Reply"]')).toBeNull()
  })

  it('goes to the list when its thread is deleted', async () => {
    const { studio, byBody, goTo } = await mount()
    const beta = byBody('on beta')
    goTo({ page: 'thread', id: beta.id })
    act(() => studio().removeRangeComment(beta.id))
    await flush()
    expect(title()).toBe('Comments')
  })
})

describe('a new comment on a phone (mock 22)', () => {
  const selectionOf = (sectionId: string): CanvasBodySelection => ({ sectionId, start: 0, end: 5, quote: 'alpha' })

  it('stands with Cancel and Comment and no title or grabber, Comment dimmed until there are words, and posts them', async () => {
    const { sectionId, calls, goTo } = await mount(null)
    goTo({ page: 'new', selection: selectionOf(sectionId) })
    expect(document.querySelector('.phone-comments-sheet--new .phone-sheet__grabber')).toBeNull()
    expect(document.querySelector('.phone-comments-sheet--new .phone-sheet__title')).toBeNull()
    expect(button('Cancel')).not.toBeNull()
    const comment = button('Comment')!
    expect(comment.getAttribute('aria-disabled')).toBe('true')
    const field = document.querySelector<HTMLTextAreaElement>('textarea[aria-label="Comment"]')!
    expect(document.activeElement).toBe(field)
    act(() => setTextareaValue(field, 'a new comment'))
    expect(button('Comment')?.getAttribute('aria-disabled')).toBeNull()
    press(button('Comment'))
    expect(calls.compose).toHaveBeenCalledWith(selectionOf(sectionId), 'a new comment')
  })

  it('forgets its words on Cancel, and keeps them when it is only closed', async () => {
    const { sectionId, calls, goTo } = await mount(null)
    goTo({ page: 'new', selection: selectionOf(sectionId) })
    act(() => setTextareaValue(document.querySelector<HTMLTextAreaElement>('textarea[aria-label="Comment"]')!, 'kept'))
    goTo(null)
    goTo({ page: 'new', selection: selectionOf(sectionId) })
    expect(document.querySelector<HTMLTextAreaElement>('textarea[aria-label="Comment"]')!.value).toBe('kept')
    press(button('Cancel'))
    expect(calls.cancel).toHaveBeenCalledTimes(1)
    goTo({ page: 'new', selection: selectionOf(sectionId) })
    expect(document.querySelector<HTMLTextAreaElement>('textarea[aria-label="Comment"]')!.value).toBe('')
  })
})
