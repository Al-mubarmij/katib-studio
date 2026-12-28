/**
 * The one mover (ACCT-2; `moveToAccount.ts`): a project made while signed in goes to the account
 * at once; offline, it waits in the writer's own view state, per person, and goes when the
 * connection comes back or after a wait that grows; the projects the server will not take in a
 * round are said in one notice, in the record's words, with Try again, and wait no longer. At
 * sign-in and each start after it (ACCT-3), every project of this browser's own goes too, and
 * those the server would not take are kept for the library's "On this device", tried again
 * silently at the next start. The door is faked at `live.moveToAccount`; the door's own move is
 * `pages/share/Sharing.test.tsx`'s, `app/moveAtSignIn.test.ts`'s and the browser checks'.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LIMITS_ON_USE } from '@katib/core/sharedProject'
import type { AccountMove } from '@/shared/persistence/studioStorage'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { createAccountMover, homeIdOf, projectsHere, SOME_DID_NOT_MOVE, type AccountMoverDeps } from './moveToAccount'

const ANA = { id: 'ana', name: 'Ana' }
const WAITING_KEY = 'katib.moveToAccount.waiting'
const REFUSED_KEY = 'katib.moveToAccount.refused'
const LATER: AccountMove = { ok: false, reason: 'unreachable', message: 'The project could not be shared. Try again.' }

function harness(answers: (projectId: string) => AccountMove | Promise<AccountMove>, options: { here?: string[]; viewState?: ReturnType<typeof createMemoryStorage>['viewState'] } = {}) {
  const viewState = options.viewState ?? createMemoryStorage().viewState
  const tried: string[] = []
  const moved: [string, string][] = []
  const refused: string[] = []
  const tryAgain: (() => void)[] = []
  const onThisDevice: (readonly string[])[] = []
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
    refused: (message, again) => {
      refused.push(message)
      if (again) tryAgain.push(again)
    },
    nameOf: (projectId) => (projectId === 'p-big' ? 'Episode 12' : ''),
    ...(options.here ? { here: () => Promise.resolve(options.here!) } : {}),
    onThisDevice: (ids) => onThisDevice.push(ids),
    onOnline: (listener) => {
      online = listener
      return () => {
        online = null
      }
    },
  }
  const waiting = (): unknown => JSON.parse(viewState.get(WAITING_KEY) ?? '{}')
  const refusedKept = (): unknown => JSON.parse(viewState.get(REFUSED_KEY) ?? '{}')
  return { deps, viewState, tried, moved, refused, tryAgain, onThisDevice, waiting, refusedKept, comeOnline: () => online?.() }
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

  it('says a project over the storage limit, and one too large to upload, in the record\'s words, each in one notice with Try again', async () => {
    const full: AccountMove = { ok: false, reason: 'storage-full', message: `Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.` }
    const big: AccountMove = { ok: false, reason: 'too-large', message: 'This project is too large to share.' }
    const h = harness((projectId) => (projectId === 'p-big' ? big : full))
    const mover = createAccountMover(h.deps)
    mover.made('p1')
    await vi.runAllTimersAsync()
    mover.made('p-big')
    await vi.runAllTimersAsync()
    expect(h.refused).toEqual([`Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.`, 'Episode 12 is too large to upload to your account.'])
    expect(h.tryAgain).toHaveLength(2)
    expect(h.waiting()).toEqual({})
    await vi.advanceTimersByTimeAsync(10 * 60_000)
    expect(h.tried).toEqual(['p1', 'p-big'])
    mover.stop()
  })

  it('says the projects one round could not move in one notice, the record\'s row 2, and keeps them for the heading', async () => {
    const h = harness((projectId) =>
      projectId === 'p-big' ? { ok: false, reason: 'too-large', message: 'This project is too large to share.' } : { ok: false, reason: 'refused', message: 'The project could not be shared. Try again.' },
    )
    const mover = createAccountMover(h.deps)
    mover.made('p1')
    mover.made('p-big')
    await vi.runAllTimersAsync()
    expect(h.refused).toEqual([SOME_DID_NOT_MOVE])
    expect(h.refusedKept()).toEqual({ ana: ['p1', 'p-big'] })
    expect(h.onThisDevice.at(-1)).toEqual(['p1', 'p-big'])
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

  it('drops a project that is gone, saying nothing', async () => {
    const h = harness(() => ({ ok: false, reason: 'gone', message: 'The project could not be shared. Try again.' }))
    const mover = createAccountMover(h.deps)
    mover.made('p2')
    await vi.runAllTimersAsync()
    expect(h.refused).toEqual([])
    expect(h.waiting()).toEqual({})
    expect(h.refusedKept()).toEqual({})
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

describe('the move at sign-in (ACCT-3)', () => {
  it('sends every project of this browser\'s own, after what waited from an earlier visit', async () => {
    const h = harness((projectId) => ({ ok: true, sharedId: `srv-${projectId}` }), { here: ['p2', 'p3', 'trashed-1'] })
    h.viewState.set(WAITING_KEY, JSON.stringify({ ana: ['p1'] }))
    const mover = createAccountMover(h.deps)
    await vi.runAllTimersAsync()
    expect(h.tried).toEqual(['p1', 'p2', 'p3', 'trashed-1'])
    expect(h.moved.map(([projectId]) => projectId)).toEqual(['p1', 'p2', 'p3', 'trashed-1'])
    expect(h.refused).toEqual([])
    expect(h.waiting()).toEqual({})
    mover.stop()
  })

  it('keeps the refused ones for the next start, tries them again there silently and last, and lets them go once moved', async () => {
    const storage = createMemoryStorage()
    let takes = false
    const answer = (projectId: string): AccountMove =>
      projectId === 'p-big' && !takes ? { ok: false, reason: 'too-large', message: 'This project is too large to share.' } : { ok: true, sharedId: `srv-${projectId}` }
    const first = harness(answer, { here: ['p-big', 'p1'], viewState: storage.viewState })
    const mover = createAccountMover(first.deps)
    await vi.runAllTimersAsync()
    expect(first.refused).toEqual(['Episode 12 is too large to upload to your account.'])
    expect(first.refusedKept()).toEqual({ ana: ['p-big'] })
    mover.stop()

    // The next start: tried again, after the others, and nothing is said again.
    const second = harness(answer, { here: ['p-big', 'p4'], viewState: storage.viewState })
    const again = createAccountMover(second.deps)
    expect(second.onThisDevice[0]).toEqual(['p-big'])
    await vi.runAllTimersAsync()
    expect(second.tried).toEqual(['p4', 'p-big'])
    expect(second.refused).toEqual([])
    expect(second.refusedKept()).toEqual({ ana: ['p-big'] })
    again.stop()

    // Once it moves, it leaves the heading.
    takes = true
    const third = harness(answer, { here: ['p-big'], viewState: storage.viewState })
    const last = createAccountMover(third.deps)
    await vi.runAllTimersAsync()
    expect(third.moved).toEqual([['p-big', 'srv-p-big']])
    expect(third.refusedKept()).toEqual({})
    expect(third.onThisDevice.at(-1)).toEqual([])
    last.stop()
  })

  it('tries again when asked, and says so again when the server still will not take it', async () => {
    const h = harness(() => ({ ok: false, reason: 'refused', message: 'The project could not be shared. Try again.' }), { here: ['p1'] })
    const mover = createAccountMover(h.deps)
    await vi.runAllTimersAsync()
    expect(h.refused).toEqual([SOME_DID_NOT_MOVE])
    h.tryAgain[0]!()
    await vi.runAllTimersAsync()
    expect(h.tried).toEqual(['p1', 'p1'])
    expect(h.refused).toEqual([SOME_DID_NOT_MOVE, SOME_DID_NOT_MOVE])
    mover.stop()
  })

  it('lets a refused project that is no longer here leave the heading, and leaves another person\'s', async () => {
    const h = harness(() => ({ ok: true, sharedId: 'srv' }), { here: [] })
    h.viewState.set(REFUSED_KEY, JSON.stringify({ ana: ['gone-1'], sam: ['p9'] }))
    const mover = createAccountMover(h.deps)
    await vi.runAllTimersAsync()
    expect(h.refusedKept()).toEqual({ sam: ['p9'] })
    expect(h.tried).toEqual([])
    mover.stop()
  })
})

describe('projectsHere', () => {
  it('lists this browser\'s own projects, the least recent first, then its Trash\'s, and the default one only while it holds writing', async () => {
    vi.useRealTimers()
    const storage = createMemoryStorage()
    const at = (day: number) => `2026-09-${String(day).padStart(2, '0')}T10:00:00.000Z`
    const project = (id: string, day: number, sharedId?: string) => ({ id, title: id, createdAt: at(day), updatedAt: at(day), documentIds: [], sharedMaterials: [], ...(sharedId ? { sharedId } : {}) })
    await storage.projects.save(project('old', 1))
    await storage.projects.save(project('new', 9))
    await storage.projects.save(project('linked', 5, 'srv-linked'))
    expect(await projectsHere(storage)).toEqual(['old', 'new'])
    const loose = { id: 'd-loose', title: 'Notes', formatId: 'format.long-video', status: 'draft' as const, sections: [], createdAt: at(3), updatedAt: at(3) }
    await storage.documents.save(loose)
    expect(await projectsHere(storage)).toEqual(['default', 'old', 'new'])
    const doomed = project('doomed', 4)
    await storage.projects.save(doomed)
    await storage.projectTrash.moveProjectToTrash(doomed, [], [], storage.documents, storage.projects, at(6))
    expect(await projectsHere(storage)).toEqual(['default', 'old', 'new', 'doomed'])
  })
})

describe('homeIdOf', () => {
  it('works out the id the server gives a person\'s Notebook, so any device knows it before it asks (`keyedProjectId`)', async () => {
    expect(await homeIdOf('user-ana')).toBe('a34b57eb-2899-870f-a24e-c3c8814a9b0a')
    expect(await homeIdOf('user-sam')).not.toBe(await homeIdOf('user-ana'))
  })
})
