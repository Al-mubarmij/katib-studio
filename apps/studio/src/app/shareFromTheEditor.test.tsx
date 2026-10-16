/**
 * Share from the editor, through the real shell (S-5): the Share button sits in the menu bar's
 * corner beside the account control only when accounts are shown; signed out, pressing it asks
 * the person to sign in first (S-4's window), and once they are in, the Share dialog opens.
 * The real `AppShell`, `StudioProvider`, `AccountProvider` and both windows; only `fetch` is
 * faked (`features/sharing/testing/fakeSharingServer.ts`), `AppShell.test.tsx`'s own mounting.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import {
  DEFAULT_PROJECT_ID,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { lazyViewReady } from '@/testLazyReady'
import { AppShell } from './AppShell'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({
        id: doc.id,
        title: doc.title,
        formatId: doc.formatId,
        status: doc.status,
        updatedAt: doc.updatedAt,
        wordCount: 0,
        projectId: doc.projectId,
      })),
    )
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

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> {
    return Promise.resolve([...this.items.values()])
  }
  save(project: Project): Promise<void> {
    this.items.set(project.id, project)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.items.delete(id)
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 5))
  })
}

/**
 * Flushes until `done` holds. A wall-clock deadline, `lazyViewReady`'s own reasoning: the first
 * dynamic `import()` in a file pays a real module transform, longer under a loaded full run
 * than any fixed number of turns; ten seconds is a backstop, never a wait actually spent.
 */
async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
  if (!done()) throw new Error(`never happened: ${what}`)
}

async function openEditor(server: FakeSharingServer) {
  vi.stubGlobal('fetch', fakeSharingFetch(server))
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() =>
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
        <Probe />
        <AppShell />
      </StudioProvider>,
    ),
  )
  await act(async () => {
    await latest!.createDocument('format.long-video', DEFAULT_PROJECT_ID)
  })
  await lazyViewReady(() => host)
  await until(() => server.calls.some((call) => call.path === '/api/switch'), 'the switch asked')
  for (let turn = 0; turn < 4; turn += 1) await flush()
}

function cornerShare(text = 'Share'): HTMLButtonElement | undefined {
  return [...(host?.querySelectorAll<HTMLButtonElement>('.ed-menubar__corner button') ?? [])].find((b) => b.textContent === text)
}

function dialog(name: string): Element | undefined {
  return [...document.querySelectorAll('[role="dialog"]')].find((el) => el.getAttribute('aria-label')?.startsWith(name))
}

function fill(input: HTMLInputElement, value: string) {
  Object.defineProperty(input, 'value', { value, configurable: true, writable: true })
  act(() => {
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function submit(form: HTMLFormElement) {
  act(() => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  await flush()
}

describe('Share in the editor', () => {
  it('is not in the corner while accounts are not shown', async () => {
    await openEditor(sharingServer({ signIn: 'allow-list' }))
    expect(host?.querySelector('.ed-menubar__corner')?.textContent ?? '').not.toContain('Share')
  })

  it('asks a signed-out person to sign in first, then opens the Share dialog', async () => {
    const server = sharingServer({ signIn: 'open', person: null })
    await openEditor(server)
    await until(() => cornerShare('Sign in to share') !== undefined, 'the Sign in to share button')
    // The corner holds "Sign in to share" where a signed-in person has Share
    // (`sign-in-when-an-app-works-signed-out.md` row 1; ADR 0237 C-2), after the document's
    // Last edit clock (`version-history-in-a-document.md` row 1, S-14).
    const buttons = [...host!.querySelectorAll('.ed-menubar__corner button')].map((b) => b.getAttribute('aria-label') ?? b.textContent)
    expect(buttons).toEqual(['Last edit', 'Sign in to share'])

    act(() => {
      cornerShare('Sign in to share')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await until(() => dialog('Sign in') !== undefined, 'the Sign in window')
    expect(dialog('Share')).toBeUndefined()

    const signIn = dialog('Sign in')!
    fill(signIn.querySelector<HTMLInputElement>('input[type="email"]')!, 'mona@example.com')
    await submit(signIn.querySelector('form')!)
    await until(() => signIn.querySelector('input[autocomplete="one-time-code"]') !== null, 'the code field')
    fill(signIn.querySelector<HTMLInputElement>('input[autocomplete="one-time-code"]')!, server.validCode)
    await submit(signIn.querySelector('form')!)

    await until(() => dialog('Share “') !== undefined, 'the Share dialog')
    expect(dialog('Sign in')).toBeUndefined()
    expect(dialog('Share “')!.textContent).toContain('Add people by email')
  })
})
