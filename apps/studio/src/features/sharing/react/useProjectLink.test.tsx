/**
 * A project's link once it has taken the person into the project (ACCT-4, ADR 0248 point 8):
 * signing out spends it, so the next person here meets nothing of it. The link's other paths
 * (You need access, sign in first, checked again for a new person) are `Sharing.test.tsx`'s.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import { AccountProvider, useAccountContext } from '@/features/account/react/AccountContext'
import { fakeSharingFetch, sharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { useProjectLink } from './useProjectLink'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const ME = { id: 'me', name: 'Mona', email: 'mona@example.com' }

let container: HTMLDivElement
let root: Root | null = null
let latestAccount: ReturnType<typeof useAccountContext> | null = null
let latestNoAccess: string | null = null
const entered: string[] = []
const enteredWithoutAccount: boolean[] = []

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  entered.length = 0
  enteredWithoutAccount.length = 0
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  latestAccount = null
  latestNoAccess = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
  if (!done()) throw new Error(`never happened: ${what}`)
}

function LinkHarness() {
  const account = useAccountContext()
  latestAccount = account
  const link = useProjectLink(account, '?project=p9', (projectId, _comment, withoutAccount) => {
    entered.push(projectId)
    enteredWithoutAccount.push(withoutAccount)
  })
  latestNoAccess = link.noAccessProjectId
  return null
}

describe("a project's link opened with no account (S-13)", () => {
  it("takes someone signed out into a project open to anyone with the link, at the link's role, and asks no sign-in", async () => {
    const server = sharingServer({ openLinks: { p9: 'editor' } })
    vi.stubGlobal('fetch', fakeSharingFetch(server))
    root = createRoot(container)
    act(() => {
      root!.render(
        <AccountProvider search="?preview=shared&project=p9">
          <LinkHarness />
        </AccountProvider>,
      )
    })
    await until(() => entered.length === 1, 'the project entered from its link')
    expect(enteredWithoutAccount).toEqual([true])
    expect(latestAccount!.signInOpen).toBe(false)
  })

  it('asks someone signed out to sign in when the link is not open to anyone', async () => {
    const server = sharingServer({ linkStatus: { p9: 200 } })
    vi.stubGlobal('fetch', fakeSharingFetch(server))
    root = createRoot(container)
    act(() => {
      root!.render(
        <AccountProvider search="?preview=shared&project=p9">
          <LinkHarness />
        </AccountProvider>,
      )
    })
    await until(() => latestAccount?.signInOpen === true, 'sign-in asked for')
    expect(entered).toEqual([])
  })
})

describe("a project's link that opened the project", () => {
  it('is spent when the person signs out: no sign-in asked for it, and the next person meets nothing of it', async () => {
    const server = sharingServer({ person: ME, linkStatus: { p9: 200 } })
    vi.stubGlobal('fetch', fakeSharingFetch(server))
    root = createRoot(container)
    act(() => {
      root!.render(
        <AccountProvider search="?preview=shared&project=p9">
          <LinkHarness />
        </AccountProvider>,
      )
    })
    await until(() => entered.length === 1, 'the project entered from its link')
    const asked = () => server.calls.filter((call) => call.path === '/api/projects/p9' && call.method === 'GET').length
    expect(asked()).toBe(1)

    await act(async () => {
      await latestAccount!.signOut()
    })
    await until(() => latestAccount?.status.kind === 'signed-out', 'signed out')
    for (let turn = 0; turn < 4; turn += 1) await flush()
    expect(latestAccount!.signInOpen).toBe(false)

    // Someone else signs in on this browser, with no access on the link: they are not told of it.
    server.person = { id: 'sam', name: 'Sam', email: 'sam@example.com' }
    server.linkStatus = { p9: 403 }
    act(() => {
      latestAccount?.refresh()
    })
    await until(() => latestAccount?.status.kind === 'signed-in', 'Sam signed in')
    for (let turn = 0; turn < 4; turn += 1) await flush()
    expect(asked()).toBe(1)
    expect(latestNoAccess).toBeNull()
    expect(entered).toEqual(['p9'])
  })
})
