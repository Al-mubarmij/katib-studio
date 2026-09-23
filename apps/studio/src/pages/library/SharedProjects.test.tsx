/**
 * The library's shared projects (S-5 brief's proof list): a project on this machine that has
 * been shared carries the shared mark; a project shared with the writer that is not on this
 * machine is a card of its own, with its owner's name; "Shared with me" keeps only those
 * someone else owns; and none of it shows while accounts are not shown. A real `LibraryPage`,
 * `StudioProvider` (memory door) and `AccountProvider`; only `fetch` is faked.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { StudioProvider } from '@/features/session/StudioProvider'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { AccountProvider } from '@/features/account/react/AccountContext'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { LibraryPage } from './LibraryPage'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const AT = '2026-09-23T10:00:00.000Z'

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/**
 * Flushes until `done` holds. A wall-clock deadline, `lazyViewReady`'s own reasoning: the first
 * dynamic `import()` in a file pays a real module transform, longer under a loaded full run
 * than any fixed number of turns; ten seconds is a backstop, never a wait actually spent.
 */
async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + 10_000
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
  if (!done()) throw new Error(`never happened: ${what}`)
}

function project(id: string, title: string, sharedId?: string): Project {
  return { id, title, createdAt: AT, updatedAt: AT, documentIds: [`${id}-doc`], sharedMaterials: [], ...(sharedId ? { sharedId } : {}) }
}

function doc(projectId: string): StudioDocument {
  return { id: `${projectId}-doc`, title: 'Script', formatId: 'format.long-video', status: 'draft', sections: [], projectId, createdAt: AT, updatedAt: AT }
}

async function mountLibrary(server: FakeSharingServer, search: string) {
  const storage = createMemoryStorage()
  await storage.projects.save(project('p1', 'Episode 12', 'srv-1'))
  await storage.projects.save(project('p2', 'Notes'))
  await storage.documents.save(doc('p1'))
  await storage.documents.save(doc('p2'))
  vi.stubGlobal('fetch', fakeSharingFetch(server))
  root = createRoot(container)
  act(() => {
    root!.render(
      <StudioProvider storage={storage}>
        <AccountProvider search={search}>
          <LibraryPage />
        </AccountProvider>
      </StudioProvider>,
    )
  })
  await until(() => container.querySelector('button[aria-label="Open Notes"]') !== null, 'the library')
  await until(() => server.calls.some((call) => call.path === '/api/switch'), 'the switch asked')
  for (let turn = 0; turn < 4; turn += 1) await flush()
}

function card(title: string): HTMLElement {
  const found = container.querySelector(`button[aria-label="Open ${title}"]`)?.closest('li')
  if (!found) throw new Error(`no card "${title}"`)
  return found
}

const LISTINGS = [
  { id: 'srv-1', name: 'Episode 12', role: 'owner' as const, ownerId: 'me', ownerName: 'Mona', updatedAt: Date.parse(AT) },
  { id: 'srv-2', name: 'Their show', role: 'editor' as const, ownerId: 'sam', ownerName: 'Sam', updatedAt: Date.parse(AT) },
]

describe('the library\'s shared projects', () => {
  it('marks a shared project, lists one shared with the writer with its owner\'s name, and filters to "Shared with me"', async () => {
    const server = sharingServer({ person: { id: 'me', name: 'Mona', email: 'mona@example.com' }, projects: LISTINGS })
    await mountLibrary(server, '?preview=shared')
    await until(() => container.querySelector('button[aria-label="Open Their show"]') !== null, 'the shared project')

    expect(card('Episode 12').querySelector('.project-shared')?.textContent).toBe('Shared')
    expect(card('Episode 12').textContent).not.toContain('Owned by')
    expect(card('Notes').querySelector('.project-shared')).toBeNull()
    const theirs = card('Their show')
    expect(theirs.querySelector('.project-shared')).not.toBeNull()
    expect(theirs.textContent).toContain('Owned by Sam')
    // Live since S-6a, which opens a shared project through the server (S-5 had it greyed).
    expect(theirs.querySelector('button[aria-label="Open Their show"]')!.hasAttribute('aria-disabled')).toBe(false)

    const filter = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Shared with me')!
    expect(filter.getAttribute('aria-pressed')).toBe('false')
    act(() => {
      filter.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await flush()
    expect(filter.getAttribute('aria-pressed')).toBe('true')
    expect([...container.querySelectorAll('.project-open')].map((b) => b.getAttribute('aria-label'))).toEqual(['Open Their show'])
  })

  it('shows none of it while accounts are not shown', async () => {
    const server = sharingServer({ signIn: 'allow-list', person: { id: 'me', name: 'Mona', email: 'mona@example.com' }, projects: LISTINGS })
    await mountLibrary(server, '')
    expect(container.querySelector('.project-shared')).toBeNull()
    expect(container.querySelector('button[aria-label="Open Their show"]')).toBeNull()
    expect([...container.querySelectorAll('button')].some((b) => b.textContent === 'Shared with me')).toBe(false)
    expect(server.calls.some((call) => call.path === '/api/projects')).toBe(false)
  })
})
