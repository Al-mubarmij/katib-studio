/**
 * THE ONE MOVER (ACCT-2; ADR 0248 point 5, `reference/patterns/moving-work-to-the-account.md`):
 * signed in, every project is made on the account. A new project, an import, a duplicate (a
 * shared project's too) and the tutorial are made in this browser as ever, and the mover sends
 * each to the account at once (`live.moveToAccount`, the shared projects' door); Share takes the
 * same path. Nothing is said when a move works, as tldraw and Excalidraw+ say nothing.
 *
 * Offline, the project is made here and waits: the ids waiting are kept in the writer's own view
 * state, per person, so a reload or the next start still moves them (Docs: "If you aren't
 * connected to the internet, you can still create, view, and edit files"). The mover tries again
 * when the browser's connection comes back, and after a wait that grows from 30 seconds to 5
 * minutes while the server does not answer. A project the server will not take is said once, in
 * the record's words, and waits no longer: it stays in this browser as the writer's own, where
 * ACCT-3's heading "On this device" shows it.
 *
 * One project moves at a time, in the order they were made. Loaded when a person signs in
 * (`react/useAccountMover.ts`), never for a writer who stays signed out.
 */
import type { AccountMove, StudioStorage } from '@/shared/persistence/studioStorage'
import { limitMessage } from './sharingClient'

/** The projects waiting to move, per person: `{ [userId]: localProjectId[] }`. */
const WAITING_KEY = 'katib.moveToAccount.waiting'
const RETRY_FIRST_MS = 30_000
const RETRY_MOST_MS = 5 * 60_000

export interface AccountMoverDeps {
  /** The person signed in, whose account the projects go to; `name` is the one comments carry. */
  person: { id: string; name: string }
  live: Pick<StudioStorage['live'], 'moveToAccount'>
  viewState: StudioStorage['viewState']
  /** A project moved: a page of it that is open becomes the account's, or it is let go. */
  moved: (projectId: string, sharedId: string) => void
  /** A project the server will not take, or a file of one that moved it had no room for, in
   *  the record's words. */
  refused: (message: string) => void
  /** A project's name, for the sentence that says it is too large. */
  nameOf: (projectId: string) => string
  /** The browser's connection coming back; `window`'s `online` unless a test says. */
  onOnline?: (listener: () => void) => () => void
}

export interface AccountMover {
  /** A project just made here: it goes to the account now, or when it can. */
  made: (projectId: string) => void
  /** Share: the project goes to the account now; its id there, or Share's sentence. */
  move: (projectId: string) => Promise<AccountMove>
  /** The person signed out: nothing more moves for them from this tab. */
  stop: () => void
}

function readWaiting(viewState: StudioStorage['viewState']): Record<string, string[]> {
  try {
    const parsed = JSON.parse(viewState.get(WAITING_KEY) ?? '{}') as unknown
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? (parsed as Record<string, string[]>) : {}
  } catch {
    return {}
  }
}

/** The sentence for a project the server will not take (`moving-work-to-the-account.md`,
 *  Differences), or `null` for a refusal that is not the writer's to act on. */
function refusalWords(outcome: Extract<AccountMove, { ok: false }>, name: string): string | null {
  if (outcome.reason === 'storage-full') return limitMessage({ error: 'storage-full' })
  if (outcome.reason === 'too-large') return `${name} is too large to upload to your account.`
  return null
}

export function createAccountMover(deps: AccountMoverDeps): AccountMover {
  const { person, viewState } = deps
  let stopped = false
  let draining: Promise<void> | null = null
  let timer: ReturnType<typeof setTimeout> | null = null
  let retryMs = RETRY_FIRST_MS

  const waiting = (): string[] => readWaiting(viewState)[person.id] ?? []
  const setWaiting = (ids: readonly string[]): void => {
    const all = readWaiting(viewState)
    const { [person.id]: _mine, ...others } = all
    viewState.set(WAITING_KEY, JSON.stringify(ids.length > 0 ? { ...others, [person.id]: ids } : others))
  }
  const leaveWaiting = (projectId: string): void => setWaiting(waiting().filter((id) => id !== projectId))

  async function moveOne(projectId: string): Promise<AccountMove> {
    const outcome = await deps.live.moveToAccount(projectId, person)
    if (stopped) return outcome
    if (outcome.ok) {
      leaveWaiting(projectId)
      deps.moved(projectId, outcome.sharedId)
      if (outcome.withheld !== undefined) deps.refused(outcome.withheld)
    } else if (outcome.reason !== 'unreachable') {
      const name = deps.nameOf(projectId)
      leaveWaiting(projectId)
      const words = refusalWords(outcome, name)
      if (words !== null) deps.refused(words)
    }
    return outcome
  }

  function later(): void {
    if (timer !== null || stopped) return
    timer = setTimeout(() => {
      timer = null
      kick()
    }, retryMs)
    retryMs = Math.min(retryMs * 2, RETRY_MOST_MS)
  }

  async function drain(): Promise<void> {
    for (const projectId of waiting()) {
      if (stopped) return
      const outcome = await moveOne(projectId)
      if (!outcome.ok && outcome.reason === 'unreachable') {
        later()
        return
      }
    }
    retryMs = RETRY_FIRST_MS
  }

  function kick(): void {
    if (stopped || draining) return
    draining = drain().finally(() => {
      draining = null
      // A project made while the others moved goes next.
      if (!stopped && timer === null && waiting().length > 0) kick()
    })
  }

  const onOnline =
    deps.onOnline ??
    ((listener: () => void) => {
      window.addEventListener('online', listener)
      return () => window.removeEventListener('online', listener)
    })
  const stopListening = onOnline(() => {
    retryMs = RETRY_FIRST_MS
    if (timer !== null) clearTimeout(timer)
    timer = null
    kick()
  })
  // What waited from an earlier visit goes now.
  kick()

  return {
    made(projectId) {
      if (stopped) return
      if (!waiting().includes(projectId)) setWaiting([...waiting(), projectId])
      kick()
    },
    move: (projectId) => moveOne(projectId),
    stop() {
      stopped = true
      if (timer !== null) clearTimeout(timer)
      timer = null
      stopListening()
    },
  }
}
