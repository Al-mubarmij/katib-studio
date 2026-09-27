/**
 * The one mover (ACCT-2; `moveToAccount.ts`): a project made while signed in goes to the account
 * at once; offline, it waits in the writer's own view state, per person, and goes when the
 * connection comes back or after a wait that grows; one the server will not take is said once
 * in the record's words and waits no longer. The door is faked at `live.moveToAccount`; the
 * door's own move is `pages/share/Sharing.test.tsx`'s and the browser checks'.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LIMITS_ON_USE } from '@katib/core/sharedProject'
import type { AccountMove } from '@/shared/persistence/studioStorage'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { createAccountMover, type AccountMoverDeps } from './moveToAccount'

const ANA = { id: 'ana', name: 'Ana' }
const WAITING_KEY = 'katib.moveToAccount.waiting'
const LATER: AccountMove = { ok: false, reason: 'unreachable', message: 'The project could not be shared. Try again.' }

function harness(answers: (projectId: string) => AccountMove | Promise<AccountMove>) {
  const { viewState } = createMemoryStorage()
  const tried: string[] = []
  const moved: [string, string][] = []
  const refused: string[] = []
  let online: (() => void) | null = null
  const deps: AccountMoverDeps = {
    person: ANA,
    live: {
      moveToAccount: (projectId) => {
        tried.push(projectId)
        return Promise.resolve(answers(projectId))
      },
    },
    viewState,
    moved: (projectId, sharedId) => moved.push([projectId, sharedId]),
    refused: (message) => refused.push(message),
    nameOf: (projectId) => (projectId === 'p-big' ? 'Episode 12' : ''),
    onOnline: (listener) => {
      online = listener
      return () => {
        online = null
      }
    },
  }
  const waiting = (): unknown => JSON.parse(viewState.get(WAITING_KEY) ?? '{}')
  return { deps, viewState, tried, moved, refused, waiting, comeOnline: () => online?.() }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('the one mover', () => {
  it('sends a project made here to the account at once, and lets it go', async () => {
    const h = harness((projectId) => ({ ok: true, sharedId: `srv-${projectId}` }))
    const mover = createAccountMover(h.deps)
    mover.made('p1')
    await vi.runAllTimersAsync()
    expect(h.tried).toEqual(['p1'])
    expect(h.moved).toEqual([['p1', 'srv-p1']])
    expect(h.waiting()).toEqual({})
    expect(h.refused).toEqual([])
    mover.stop()
  })

  it('moves one project at a time, in the order they were made', async () => {
    const releases: (() => void)[] = []
    const h = harness((projectId) => new Promise<AccountMove>((resolve) => releases.push(() => resolve({ ok: true, sharedId: `srv-${projectId}` }))))
    const mover = createAccountMover(h.deps)
    mover.made('p1')
    mover.made('p2')
    await vi.advanceTimersByTimeAsync(0)
    expect(h.tried).toEqual(['p1'])
    releases.shift()!()
    await vi.advanceTimersByTimeAsync(0)
    expect(h.tried).toEqual(['p1', 'p2'])
    releases.shift()!()
    await vi.advanceTimersByTimeAsync(0)
    expect(h.moved.map(([projectId]) => projectId)).toEqual(['p1', 'p2'])
    mover.stop()
  })

  it('keeps a project that cannot reach the server waiting, per person, and sends it when the connection comes back', async () => {
    let reachable = false
    const h = harness((projectId) => (reachable ? { ok: true, sharedId: `srv-${projectId}` } : LATER))
    const mover = createAccountMover(h.deps)
    mover.made('p1')
    await vi.advanceTimersByTimeAsync(0)
    expect(h.moved).toEqual([])
    expect(h.waiting()).toEqual({ ana: ['p1'] })
    expect(h.refused).toEqual([])
    reachable = true
    h.comeOnline()
    await vi.advanceTimersByTimeAsync(0)
    expect(h.moved).toEqual([['p1', 'srv-p1']])
    expect(h.waiting()).toEqual({})
    mover.stop()
  })

  it('tries again after 30 seconds, then waits twice as long each time, up to 5 minutes', async () => {
    const h = harness(() => LATER)
    const mover = createAccountMover(h.deps)
    mover.made('p1')
    await vi.advanceTimersByTimeAsync(0)
    expect(h.tried).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(29_999)
    expect(h.tried).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(h.tried).toHaveLength(2)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(h.tried).toHaveLength(3)
    await vi.advanceTimersByTimeAsync(120_000 + 240_000)
    expect(h.tried).toHaveLength(5)
    await vi.advanceTimersByTimeAsync(299_999)
    expect(h.tried).toHaveLength(5)
    await vi.advanceTimersByTimeAsync(1)
    expect(h.tried).toHaveLength(6)
    mover.stop()
  })

  it('sends, on the next start, what waited from an earlier visit, and leaves another person\'s waiting', async () => {
    const h = harness((projectId) => ({ ok: true, sharedId: `srv-${projectId}` }))
    h.viewState.set(WAITING_KEY, JSON.stringify({ ana: ['p1'], sam: ['p9'] }))
    const mover = createAccountMover(h.deps)
    await vi.advanceTimersByTimeAsync(0)
    expect(h.tried).toEqual(['p1'])
    expect(h.waiting()).toEqual({ sam: ['p9'] })
    mover.stop()
  })

  it('says a project over the storage limit, and one too large to upload, in the record\'s words, once', async () => {
    const h = harness((projectId) =>
      projectId === 'p-big'
        ? { ok: false, reason: 'too-large', message: 'This project is too large to share.' }
        : { ok: false, reason: 'storage-full', message: `Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.` },
    )
    const mover = createAccountMover(h.deps)
    mover.made('p1')
    mover.made('p-big')
    await vi.runAllTimersAsync()
    expect(h.refused).toEqual([`Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.`, 'Episode 12 is too large to upload to your account.'])
    expect(h.waiting()).toEqual({})
    await vi.advanceTimersByTimeAsync(10 * 60_000)
    expect(h.tried).toEqual(['p1', 'p-big'])
    mover.stop()
  })

  it('says once, in the limit\'s words, a file a moved project kept that found no room on the account', async () => {
    const full = `Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.`
    const h = harness((projectId) => ({ ok: true, sharedId: `srv-${projectId}`, withheld: full }))
    const mover = createAccountMover(h.deps)
    mover.made('p1')
    await vi.runAllTimersAsync()
    expect(h.moved).toEqual([['p1', 'srv-p1']])
    expect(h.refused).toEqual([full])
    expect(h.waiting()).toEqual({})
    mover.stop()
  })

  it('says nothing of a refusal that is not the writer\'s to act on, and drops a project that is gone', async () => {
    const h = harness((projectId) =>
      projectId === 'p1' ? { ok: false, reason: 'refused', message: 'The project could not be shared. Try again.' } : { ok: false, reason: 'gone', message: 'The project could not be shared. Try again.' },
    )
    const mover = createAccountMover(h.deps)
    mover.made('p1')
    mover.made('p2')
    await vi.runAllTimersAsync()
    expect(h.refused).toEqual([])
    expect(h.waiting()).toEqual({})
    mover.stop()
  })

  it('answers Share with the move itself, and moves nothing more once the person signs out', async () => {
    const h = harness(() => LATER)
    const mover = createAccountMover(h.deps)
    await expect(mover.move('p1')).resolves.toEqual(LATER)
    // Share's own move is not a made project: it does not wait.
    expect(h.waiting()).toEqual({})
    mover.made('p2')
    await vi.advanceTimersByTimeAsync(0)
    mover.stop()
    await vi.advanceTimersByTimeAsync(10 * 60_000)
    h.comeOnline()
    expect(h.tried).toEqual(['p1', 'p2'])
  })
})
