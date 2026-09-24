/**
 * A comment's replies in a writer's own project (S-9): the Inspector's comment card on a real
 * `StudioProvider` over the browser door, as `InspectorTab.test.tsx` mounts it. A reply is
 * added under the comment with its time and no author (one person, no accounts), changed and
 * removed, and undone; resolving closes the comment to replies and Reopen opens it again; a
 * comment saved before replies existed reads as it did, and "@" is only a character here.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import { DEFAULT_PROJECT_ID, type DocumentRepository, type DocumentSummary, type Project, type ProjectRepository, type StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { CommentsGroup } from './InspectorTab'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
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

function setTextareaValue(field: HTMLTextAreaElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!
  descriptor.set!.call(field, value)
  field.setSelectionRange(value.length, value.length)
  field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
}

async function mount() {
  let latest: StudioValue | null = null
  function Harness() {
    const studio = useStudio()
    latest = studio
    return <CommentsGroup section={studio.activeDocument?.sections[0] ?? null} selection={null} onSelectionChange={() => undefined} />
  }
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() =>
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
        <Harness />
      </StudioProvider>,
    ),
  )
  const studio = (): StudioValue => latest!
  await act(async () => {
    await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID)
  })
  const sectionId = studio().activeDocument!.sections[0]!.id
  act(() => {
    studio().editSection(sectionId, { body: 'alpha beta' })
    studio().addRangeComment(sectionId, 0, 5, 'first note')
  })
  return { studio, host: container }
}

const card = (host: HTMLElement) => host.querySelector<HTMLElement>('[data-comment-id]')!
const replyField = (host: HTMLElement) => card(host).querySelector<HTMLTextAreaElement>('.ed-comment-reply-form textarea')
const replyButton = (host: HTMLElement) => [...card(host).querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === 'Reply')!

function reply(host: HTMLElement, text: string) {
  act(() => setTextareaValue(replyField(host)!, text))
  act(() => {
    replyButton(host).closest('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
}

describe('a comment\'s replies in a writer\'s own project (S-9)', () => {
  it('reads a comment saved before replies existed as it did, with a Reply field under it', async () => {
    const { studio, host } = await mount()
    const comment = studio().activeDocument!.comments![0]!
    expect(comment).not.toHaveProperty('replies')
    expect(card(host).querySelector('.ed-comment-replies')).toBeNull()
    expect(replyField(host)!.getAttribute('aria-label')).toBe('Reply to comment 1 on “alpha”: first note')
    expect(replyButton(host).disabled).toBe(true)
  })

  it('adds a reply under the comment with its time, changes and removes it, and undoes', async () => {
    const { studio, host } = await mount()
    reply(host, 'Agreed, @Ben.')
    const replies = studio().activeDocument!.comments![0]!.replies!
    expect(replies).toHaveLength(1)
    expect(replies[0]).toMatchObject({ body: 'Agreed, @Ben.' })
    // One person, no accounts: no author, and "@" was only a character (no one to mention).
    expect(replies[0]).not.toHaveProperty('author')
    expect(replies[0]).not.toHaveProperty('mentions')
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    expect(replyField(host)!.value).toBe('')

    const item = card(host).querySelector<HTMLElement>('.ed-comment-reply')!
    expect(item.querySelector('time')!.getAttribute('dateTime')).toBe(replies[0]!.createdAt)
    const edit = item.querySelector<HTMLTextAreaElement>('textarea')!
    expect(edit.getAttribute('aria-label')).toBe('Edit reply 1 to comment 1 on “alpha”: first note')
    act(() => setTextareaValue(edit, 'Agreed.'))
    act(() => {
      edit.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    })
    expect(studio().activeDocument!.comments![0]!.replies![0]!.body).toBe('Agreed.')

    act(() => studio().undo())
    expect(studio().activeDocument!.comments![0]!.replies![0]!.body).toBe('Agreed, @Ben.')

    const remove = item.querySelector<HTMLButtonElement>('[aria-label^="Remove reply 1"]')!
    act(() => remove.click())
    expect(studio().activeDocument!.comments![0]).not.toHaveProperty('replies')
    expect(card(host).querySelector('.ed-comment-reply')).toBeNull()
  })

  it('closes to replies while resolved, keeping those it has, and opens again on Reopen', async () => {
    const { studio, host } = await mount()
    reply(host, 'Done.')
    const commentId = studio().activeDocument!.comments![0]!.id
    act(() => studio().resolveRangeComment(commentId))
    expect(replyField(host)).toBeNull()
    expect(card(host).querySelectorAll('.ed-comment-reply')).toHaveLength(1)
    act(() => studio().reopenRangeComment(commentId))
    expect(replyField(host)).not.toBeNull()
  })
})
