/**
 * A COMMENT'S CARD in a writer's own project (ADR 0237 C-4), on a real `StudioProvider`
 * over the browser door, as `InspectorTab.test.tsx` mounts its surfaces: the head and the
 * text as the record has them (`reference/patterns/comments-in-a-document.md` rows 11 to
 * 13 and Differences row 4), Resolve and Re-open (rows 15, 26), More with Edit, Delete and
 * Link to comment (rows 16 to 19), Cancel (row 8), and the pick when focus lands in it
 * (row 10).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import { createProject, DEFAULT_PROJECT_ID, type DocumentRepository, type DocumentSummary, type Project, type ProjectRepository, type StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { CommentCard, commentTime } from './CommentCard'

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

const own: Project = { ...createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z', title: 'Rawa' }), metadata: { projectTypeId: 'project.campaign' } }
const projects: ProjectRepository = {
  list: () => Promise.resolve([own]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

function setTextareaValue(field: HTMLTextAreaElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!
  descriptor.set!.call(field, value)
  field.setSelectionRange(value.length, value.length)
  field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
}

async function mount(options: { linkTo?: string | null; showQuote?: boolean; picked?: boolean; inNotebook?: boolean } = {}) {
  let latest: StudioValue | null = null
  const onPick = vi.fn()
  function Harness() {
    const studio = useStudio()
    latest = studio
    const comment = studio.activeDocument?.comments?.[0]
    if (!comment) return null
    return <CommentCard comment={comment} picked={options.picked ?? false} onPick={onPick} linkTo={options.linkTo ?? null} showQuote={options.showQuote ?? false} />
  }
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() =>
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects })}>
        <Harness />
      </StudioProvider>,
    ),
  )
  const studio = (): StudioValue => latest!
  await act(async () => {
    await studio().createDocument(listFormats()[0]!.id, options.inNotebook ? DEFAULT_PROJECT_ID : own.id)
  })
  const sectionId = studio().activeDocument!.sections[0]!.id
  act(() => {
    studio().editSection(sectionId, { body: 'alpha beta' })
    studio().addRangeComment(sectionId, 0, 5, 'first note')
  })
  return { studio, host: container, onPick }
}

const card = (host: HTMLElement) => host.querySelector<HTMLElement>('article.ed-comment')!
const buttonNamed = (host: HTMLElement, name: string) =>
  [...host.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === name || button.getAttribute('aria-label') === name) ?? null
const menuRows = () => [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')]
const menuRow = (label: string) => menuRows().find((row) => row.textContent?.trim() === label) ?? null

function openMore(host: HTMLElement) {
  const more = buttonNamed(host, 'More')!
  act(() => {
    more.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    more.click()
  })
}

describe('the card in a writer’s own project', () => {
  it('shows the time and the text, and no name or picture, written signed out (Differences row 4)', async () => {
    const { studio, host } = await mount()
    const comment = studio().activeDocument!.comments![0]!
    expect(card(host).getAttribute('data-comment-id')).toBe(comment.id)
    expect(card(host).querySelector('.ed-comment-face')).toBeNull()
    expect(card(host).querySelector('.ed-comment-name')).toBeNull()
    const time = card(host).querySelector('time')!
    expect(time.getAttribute('datetime')).toBe(comment.createdAt)
    expect(time.textContent).toBe(commentTime(comment.createdAt))
    expect(card(host).querySelector('.ed-comment-text')?.textContent).toBe('first note')
    // The words the comment was left on are not repeated on a card beside them.
    expect(card(host).querySelector('q')).toBeNull()
    expect(card(host).getAttribute('aria-label')).toBe(commentTime(comment.createdAt))
  })

  it('quotes the words it was left on when asked (Differences row 6)', async () => {
    const { host } = await mount({ showQuote: true })
    expect(card(host).querySelector('q')?.textContent).toBe('alpha')
  })

  it('is picked when focus lands in it (row 10)', async () => {
    const { studio, host, onPick } = await mount()
    act(() => card(host).focus())
    expect(onPick).toHaveBeenCalledWith(studio().activeDocument!.comments![0]!.id)
  })

  it('Resolve closes it and Re-open puts it back (rows 15, 26)', async () => {
    const { studio, host } = await mount()
    expect(buttonNamed(host, 'Re-open')).toBeNull()
    act(() => buttonNamed(host, 'Resolve')!.click())
    expect(studio().activeDocument!.comments![0]!.state).toBe('resolved')
    expect(buttonNamed(host, 'Resolve')).toBeNull()
    act(() => buttonNamed(host, 'Re-open')!.click())
    expect(studio().activeDocument!.comments![0]!.state).toBe('open')
  })

  it('More holds Edit, Ask somebody and Delete, and Link to comment only where there is an address (rows 16 to 19)', async () => {
    const { host } = await mount()
    openMore(host)
    expect(menuRows().map((row) => row.textContent?.trim())).toEqual(['Edit', 'Ask somebody', 'Delete'])
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
  })

  it('nobody is asked in the Notebook, which has no Catch up (ADR 0262)', async () => {
    const { host } = await mount({ inNotebook: true })
    openMore(host)
    expect(menuRows().map((row) => row.textContent?.trim())).toEqual(['Edit', 'Delete'])
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
  })

  it('Ask somebody opens For and By, and what is written there stands on the comment (C9-7)', async () => {
    const { studio, host } = await mount({ picked: true })
    const comment = () => studio().activeDocument!.comments![0]!
    openMore(host)
    await act(async () => {
      menuRow('Ask somebody')!.click()
      await import('../answers/answerParts')
    })
    const field = (label: string) => {
      const named = [...host.querySelectorAll('label')].find((one) => one.textContent === label)
      return host.querySelector<HTMLInputElement>(`[id="${named?.htmlFor}"]`)
    }
    await vi.waitFor(() => expect(field('For')).not.toBeNull())
    expect(document.activeElement).toBe(field('For'))
    const type = (input: HTMLInputElement, value: string) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
      input.dispatchEvent(new InputEvent('input', { bubbles: true }))
    }
    act(() => type(field('For')!, ' لينا '))
    // Nothing is written until the field is left.
    expect(comment().for).toBeUndefined()
    act(() => field('For')!.blur())
    expect(comment()).toMatchObject({ for: { name: 'لينا' }, body: 'first note' })
    act(() => type(field('By')!, '2027-03-04'))
    expect(comment().by).toBe('2027-03-04')
    // It is a question now, so there is nothing to ask again; and it reads back once it is resolved.
    openMore(host)
    expect(menuRows().map((row) => row.textContent?.trim())).toEqual(['Edit', 'Delete'])
    act(() => buttonNamed(host, 'Resolve')!.click())
    expect(comment()).toMatchObject({ state: 'resolved', for: { name: 'لينا' }, by: '2027-03-04' })
  })

  it('Link to comment copies the address (row 19)', async () => {
    const writeText = vi.fn((_text: string) => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    const { host } = await mount({ linkTo: 'https://app.katibstudio.com/?project=p1&comment=c1' })
    openMore(host)
    expect(menuRows().map((row) => row.textContent?.trim())).toEqual(['Edit', 'Ask somebody', 'Delete', 'Link to comment'])
    act(() => menuRow('Link to comment')!.click())
    expect(writeText).toHaveBeenCalledWith('https://app.katibstudio.com/?project=p1&comment=c1')
    delete (navigator as { clipboard?: unknown }).clipboard
  })

  it('Edit opens the words in a field; ⌘Enter keeps the change and the focus returns to the text (row 17)', async () => {
    const { studio, host } = await mount()
    openMore(host)
    act(() => menuRow('Edit')!.click())
    const field = card(host).querySelector<HTMLTextAreaElement>('textarea[aria-label="Edit"]')!
    expect(field.value).toBe('first note')
    expect(document.activeElement).toBe(field)
    act(() => setTextareaValue(field, 'first note, sharpened'))
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true }))
    })
    expect(studio().activeDocument!.comments![0]!.body).toBe('first note, sharpened')
    expect(card(host).querySelector('textarea')).toBeNull()
    expect(document.activeElement).toBe(card(host).querySelector('.ed-comment-text span'))
  })

  it('Cancel closes the edit and keeps nothing (row 8)', async () => {
    const { studio, host } = await mount()
    openMore(host)
    act(() => menuRow('Edit')!.click())
    const field = card(host).querySelector<HTMLTextAreaElement>('textarea[aria-label="Edit"]')!
    act(() => setTextareaValue(field, 'thrown away'))
    act(() => buttonNamed(host, 'Cancel')!.click())
    expect(studio().activeDocument!.comments![0]!.body).toBe('first note')
    expect(card(host).querySelector('textarea')).toBeNull()
  })

  it('Delete removes it (row 18)', async () => {
    const { studio, host } = await mount()
    openMore(host)
    act(() => menuRow('Delete')!.click())
    expect(studio().activeDocument!.comments ?? []).toHaveLength(0)
  })
})

const replyField = (host: HTMLElement) => card(host).querySelector<HTMLTextAreaElement>('.ed-comment-reply-form textarea[aria-label="Reply"]')
const replyMore = (host: HTMLElement, index: number) => card(host).querySelectorAll<HTMLElement>('.ed-comment-reply')[index]?.querySelector<HTMLButtonElement>('button[aria-label="More"]') ?? null

function reply(host: HTMLElement, text: string) {
  act(() => setTextareaValue(replyField(host)!, text))
  act(() => buttonNamed(host, 'Reply')!.click())
}

describe('replies in a writer’s own project (rows 20 and 21)', () => {
  it('shows the Reply field once the card is picked, and not before', async () => {
    const { host } = await mount()
    expect(replyField(host)).toBeNull()
    const { host: pickedHost } = await mount({ picked: true })
    expect(replyField(pickedHost)).not.toBeNull()
    expect(buttonNamed(pickedHost, 'Reply')?.disabled).toBe(true)
  })

  it('adds a reply under the comment with its time and no author; "@" is only a character', async () => {
    const { studio, host } = await mount({ picked: true })
    act(() => setTextareaValue(replyField(host)!, '@'))
    expect(document.querySelector('[role="listbox"]')).toBeNull()
    reply(host, 'Agreed, @Ben.')
    const replies = studio().activeDocument!.comments![0]!.replies!
    expect(replies).toHaveLength(1)
    expect(replies[0]).toMatchObject({ body: 'Agreed, @Ben.' })
    expect(replies[0]).not.toHaveProperty('author')
    expect(replies[0]).not.toHaveProperty('mentions')
    const item = card(host).querySelector('.ed-comment-reply')!
    expect(item.querySelector('.ed-comment-name')).toBeNull()
    expect(item.querySelector('time')?.getAttribute('datetime')).toBe(replies[0]!.createdAt)
    expect(item.querySelector('.ed-comment-text')?.textContent).toBe('Agreed, @Ben.')
    expect(replyField(host)?.value).toBe('')
  })

  it('a reply’s More holds Edit and Delete (rows 16 to 18)', async () => {
    const { studio, host } = await mount({ picked: true })
    reply(host, 'First thought.')
    act(() => {
      replyMore(host, 0)!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
      replyMore(host, 0)!.click()
    })
    expect(menuRows().map((row) => row.textContent?.trim())).toEqual(['Edit', 'Delete'])
    act(() => menuRow('Edit')!.click())
    const field = card(host).querySelector<HTMLTextAreaElement>('.ed-comment-reply textarea[aria-label="Edit"]')!
    act(() => setTextareaValue(field, 'Second thought.'))
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true }))
    })
    expect(studio().activeDocument!.comments![0]!.replies![0]!.body).toBe('Second thought.')
    act(() => {
      replyMore(host, 0)!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
      replyMore(host, 0)!.click()
    })
    act(() => menuRow('Delete')!.click())
    expect(studio().activeDocument!.comments![0]!.replies ?? []).toHaveLength(0)
  })

  it('closes to replies while resolved, keeping those it has (Steps 7)', async () => {
    const { studio, host } = await mount({ picked: true })
    reply(host, 'Kept.')
    act(() => buttonNamed(host, 'Resolve')!.click())
    expect(studio().activeDocument!.comments![0]!.state).toBe('resolved')
    expect(replyField(host)).toBeNull()
    expect(card(host).querySelectorAll('.ed-comment-reply')).toHaveLength(1)
    act(() => buttonNamed(host, 'Re-open')!.click())
    expect(replyField(host)).not.toBeNull()
  })
})

/**
 * A long comment reads at its full length (owner register row 38): the card's edit field, its
 * Reply field and the box for a new comment grow to their content through the studio's one
 * mechanism (`useAutoGrow`, `shared/autoGrow.ts`). jsdom has no layout, so the wiring is read
 * from the source, as `InspectorTab.test.tsx` read the Inspector's card before C-4.
 */
describe('a long comment grows its field (owner register row 38)', () => {
  it('wires every comment field to useAutoGrow', () => {
    const card = readFileSync(join(__dirname, 'CommentCard.tsx'), 'utf8')
    const composer = readFileSync(join(__dirname, 'CommentComposer.tsx'), 'utf8')
    expect(card.match(/useAutoGrow\(/g)?.length).toBe(2)
    expect(composer.match(/useAutoGrow\(/g)?.length).toBe(1)
  })
})
