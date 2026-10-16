/**
 * THE COMMENTS TAB in a writer's own project (ADR 0237 C-4), on a real `StudioProvider` over
 * the browser door: every comment newest first (row 35), the filter All types or Resolved
 * (rows 33, 34), a comment whose words were deleted with its quoted words (Differences row
 * 6), one list with no All comments / For you (Differences row 9), and a row's pick reported
 * (row 35). The For you rule is checked on its own (`commentInvolves`).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import { DEFAULT_PROJECT_ID, type DocumentRepository, type DocumentSummary, type Project, type ProjectRepository, type RangeComment, type StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage, type DevicePerson } from '@/shared/persistence/studioStorage'
import { CommentsTab, commentInvolves, commentRows } from './CommentsTab'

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
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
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

async function flush() {
  await act(async () => {
    await Promise.resolve()
  })
}

/**
 * Three comments: the first resolved, the second on words then deleted, the third open —
 * written by whoever is `signedIn` (the account's `rememberPerson`), and picked when `picked`.
 */
async function mount(options: { picked?: boolean; replyHere?: boolean; signedIn?: DevicePerson } = {}) {
  let latest: StudioValue | null = null
  const onPick = vi.fn()
  function Harness() {
    const studio = useStudio()
    latest = studio
    const comments = studio.activeDocument?.comments ?? []
    return <CommentsTab comments={comments} pickedId={options.picked ? (comments.at(-1)?.id ?? null) : null} onPick={onPick} replyHere={options.replyHere} />
  }
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const storage = createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })
  if (options.signedIn) await storage.sharedCopies.rememberPerson(options.signedIn)
  act(() =>
    root?.render(
      <StudioProvider storage={storage}>
        <Harness />
      </StudioProvider>,
    ),
  )
  const studio = (): StudioValue => latest!
  await act(async () => {
    await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID)
  })
  const sectionId = studio().activeDocument!.sections[0]!.id
  act(() => studio().editSection(sectionId, { body: 'alpha beta gamma' }))
  act(() => studio().addRangeComment(sectionId, 0, 5, 'first, resolved'))
  act(() => studio().addRangeComment(sectionId, 6, 10, 'second, its words deleted'))
  act(() => studio().addRangeComment(sectionId, 11, 16, 'third, open'))
  const [first] = studio().activeDocument!.comments!
  act(() => studio().resolveRangeComment(first!.id))
  act(() => studio().editSection(sectionId, { body: 'alpha gamma' }))
  // The card arrives from its own chunk, as in the studio.
  await act(async () => {
    await import('./commentParts')
  })
  await flush()
  return { studio, host: container, onPick }
}

const rowTexts = (host: HTMLElement) => [...host.querySelectorAll<HTMLElement>('.ed-comments-rows .ed-comment-text')].map((el) => el.textContent)
const buttonNamed = (host: HTMLElement, name: string) => [...host.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === name) ?? null
// By the row's own label: a checked row's text carries its check mark too.
const menuRow = (label: string) =>
  [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitemcheckbox"]')].find((row) => row.querySelector('.ed-menu-label')?.textContent === label) ?? null

describe('the Comments tab in a writer’s own project', () => {
  it('lists every comment newest first, with no All comments / For you (row 35; Differences row 9)', async () => {
    const { studio, host } = await mount()
    expect(studio().activeDocument!.comments).toHaveLength(3)
    expect(rowTexts(host)).toEqual(['third, open', 'second, its words deleted', 'first, resolved'])
    expect(host.querySelector('[role="tablist"]')).toBeNull()
  })

  it('shows the words a deleted-words comment was left on, quoted, and no label (Differences row 6)', async () => {
    const { studio, host } = await mount()
    const detached = studio().activeDocument!.comments!.find((comment) => comment.anchor.state !== 'attached')
    expect(detached?.body).toBe('second, its words deleted')
    const cards = [...host.querySelectorAll<HTMLElement>('.ed-comments-rows .ed-comment')]
    const quoted = cards.filter((card) => card.querySelector('q') !== null)
    expect(quoted.map((card) => card.querySelector('q')?.textContent)).toEqual(['beta'])
    expect(host.textContent).not.toContain('Detached')
    expect(host.textContent).not.toContain('Attached')
  })

  it('filters to Resolved and back to All types (rows 33, 34)', async () => {
    const { host } = await mount()
    const filter = buttonNamed(host, 'All types')!
    act(() => {
      filter.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
      filter.click()
    })
    expect(menuRow('All types')?.getAttribute('aria-checked')).toBe('true')
    act(() => menuRow('Resolved')!.click())
    expect(rowTexts(host)).toEqual(['first, resolved'])
    expect(buttonNamed(host, 'Resolved')).not.toBeNull()
    const again = buttonNamed(host, 'Resolved')!
    act(() => {
      again.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
      again.click()
    })
    act(() => menuRow('All types')!.click())
    expect(rowTexts(host)).toHaveLength(3)
  })

  it('reports a row picked when focus lands in it (row 35)', async () => {
    const { studio, host, onPick } = await mount()
    const row = host.querySelector<HTMLElement>('.ed-comments-rows .ed-comment')!
    act(() => row.focus())
    expect(onPick).toHaveBeenCalledWith(row.dataset.commentId)
    expect(studio().activeDocument!.comments!.some((comment) => comment.id === row.dataset.commentId)).toBe(true)
    expect(host.querySelector('.ed-comment-reply-form')).toBeNull()
  })

  it('shows the Reply field under the picked row only (row 20)', async () => {
    const { host } = await mount({ picked: true })
    const forms = [...host.querySelectorAll<HTMLElement>('.ed-comments-rows .ed-comment-reply-form')]
    expect(forms).toHaveLength(1)
    expect(forms[0]?.closest('.ed-comment')?.querySelector('.ed-comment-text')?.textContent).toBe('third, open')
  })

  it('shows the picked row without it while the card in the margin holds it (Differences, rows 20, 21 and 35)', async () => {
    const { host } = await mount({ picked: true, replyHere: false })
    const picked = host.querySelector<HTMLElement>('.ed-comments-rows .ed-comment.is-picked')
    expect(picked?.querySelector('.ed-comment-text')?.textContent).toBe('third, open')
    expect(host.querySelector('.ed-comment-reply-form')).toBeNull()
  })

  it('shows the face, the name, then the time on a comment with an author (the owner, 2026-09-25)', async () => {
    const { host } = await mount({ signedIn: { id: 'ana', name: 'Ana', email: 'ana@example.com' } })
    const heads = [...host.querySelectorAll<HTMLElement>('.ed-comments-rows .ed-comment > .ed-comment-head')].map((head) =>
      [...head.querySelectorAll('.ed-comment-face, .ed-comment-name, .ed-comment-time')].map(
        (part) => `${part.classList.contains('ed-comment-face') ? 'face' : part.classList.contains('ed-comment-name') ? 'name' : 'time'} ${part.textContent}`,
      ),
    )
    expect(heads).toHaveLength(3)
    for (const head of heads) expect(head).toEqual(['face A', 'name Ana', expect.stringMatching(/^time \S/)])
  })

  it('shows the time alone on a comment written signed out', async () => {
    const { host } = await mount()
    expect(host.querySelector('.ed-comments-rows .ed-comment-face')).toBeNull()
    expect(host.querySelector('.ed-comments-rows .ed-comment-name')).toBeNull()
    expect(host.querySelectorAll('.ed-comments-rows .ed-comment-time')).toHaveLength(3)
  })
})

describe('For you (row 32)', () => {
  const at = (n: number) => new Date(2026, 8, 25, 12, n).toISOString()
  const comment = (id: string, over: Partial<RangeComment> = {}): RangeComment => ({
    id,
    body: id,
    state: 'open',
    createdAt: at(Number(id.slice(1))),
    updatedAt: at(Number(id.slice(1))),
    anchor: { id: `a${id}`, sectionId: 's', start: 0, end: 1, quote: 'a', prefix: '', suffix: '', state: 'attached' },
    ...over,
  })

  it('is a thread the person wrote, replied to, or was named in', () => {
    const me = { id: 'me', name: 'Me' }
    const other = { id: 'other', name: 'Other' }
    expect(commentInvolves(comment('c1', { author: me }), 'me')).toBe(true)
    expect(commentInvolves(comment('c2', { author: other, mentions: [me] }), 'me')).toBe(true)
    expect(commentInvolves(comment('c3', { author: other, replies: [{ id: 'r', body: 'r', createdAt: at(1), updatedAt: at(1), author: me }] }), 'me')).toBe(true)
    expect(commentInvolves(comment('c4', { author: other, replies: [{ id: 'r', body: 'r', createdAt: at(1), updatedAt: at(1), author: other, mentions: [me] }] }), 'me')).toBe(true)
    expect(commentInvolves(comment('c5', { author: other }), 'me')).toBe(false)
  })

  it('keeps only those threads, newest first, and Resolved narrows them too', () => {
    const me = { id: 'me', name: 'Me' }
    const other = { id: 'other', name: 'Other' }
    const all = [comment('c1', { author: me }), comment('c2', { author: other }), comment('c3', { author: me, state: 'resolved' })]
    expect(commentRows(all, 'all', 'you', 'me').map((row) => row.id)).toEqual(['c3', 'c1'])
    expect(commentRows(all, 'resolved', 'you', 'me').map((row) => row.id)).toEqual(['c3'])
    expect(commentRows(all, 'all', 'all', null).map((row) => row.id)).toEqual(['c3', 'c2', 'c1'])
    expect(commentRows(all, 'all', 'you', null)).toEqual([])
  })
})
