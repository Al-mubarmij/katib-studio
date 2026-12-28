/**
 * THE ONE MOVER (ACCT-2; ADR 0248 point 5, `reference/patterns/moving-work-to-the-account.md`):
 * signed in, every project is made on the account. A new project, an import, a duplicate (a
 * shared project's too) and the tutorial are made in this browser as ever, and the mover sends
 * each to the account at once (`live.moveToAccount`, the shared projects' door); Share takes the
 * same path. Nothing is said when a move works, as tldraw and Excalidraw+ say nothing.
 *
 * THE MOVE AT SIGN-IN (ACCT-3; ADR 0248 point 4): when a person signs in, and at each start
 * signed in while any remain, every project of this browser's own goes the same way, unasked and
 * unannounced, the Trash's too (`projectsHere`), the least recently worked on first: the account
 * lists its projects by when each last changed there, so the one worked on last arrives last and
 * the library keeps the order the writer left it in. Each stays here until the account's copy is
 * read back whole, then goes (`sharedProjectsEngine.ts`).
 *
 * Offline, a project waits: the ids waiting are kept in the writer's own view state, per person,
 * so a reload or the next start still moves them (Docs: "If you aren't connected to the internet,
 * you can still create, view, and edit files"). The mover tries again when the browser's
 * connection comes back, and after a wait that grows from 30 seconds to 5 minutes while the server
 * does not answer.
 *
 * A project the server will not take stays in this browser, under the library's heading "On this
 * device" (`onThisDevice`), kept per person in the view state so the heading shows from the next
 * start on. Each round of moves that meets a refusal says so in one notice, in the record's words,
 * with Try again; a project refused again at a later start is tried silently, since its heading
 * already says where it is (the owner's ruling: a real failure is told plainly, once).
 *
 * One project moves at a time. Loaded when a person signs in (`react/useAccountMover.ts`), never
 * for a writer who stays signed out.
 */
import { HOME_CREATE_KEY, isDefaultProject, projectIdOf, withDefaultProject } from '@katib/core'
import type { AccountMove, StudioStorage } from '@/shared/persistence/studioStorage'
import { limitMessage } from './sharingClient'

/** The projects waiting to move, per person: `{ [userId]: localProjectId[] }`. */
const WAITING_KEY = 'katib.moveToAccount.waiting'
/** The projects the server would not take, per person: `{ [userId]: localProjectId[] }`. */
const REFUSED_KEY = 'katib.moveToAccount.refused'
const RETRY_FIRST_MS = 30_000
const RETRY_MOST_MS = 5 * 60_000

/** The record's sentence for projects that did not move (`moving-work-to-the-account.md` row 2). */
export const SOME_DID_NOT_MOVE = 'We failed to upload some of the projects you created before you signed in.'

export interface AccountMoverDeps {
  /** The person signed in, whose account the projects go to; `name` is the one comments carry. */
  person: { id: string; name: string }
  live: Pick<StudioStorage['live'], 'moveToAccount'>
  viewState: StudioStorage['viewState']
  /** A project moved: a page of it that is open becomes the account's, or it is let go. */
  moved: (projectId: string, sharedId: string) => void
  /** Projects the server would not take, or a file of one that moved it had no room for, in the
   *  record's words; with Try again for projects that can be sent again. */
  refused: (message: string, tryAgain: (() => void) | null) => void
  /** A project's name, for the sentence that says it is too large. */
  nameOf: (projectId: string) => string
  /** This browser's own projects not yet on the account, each start (`projectsHere`); none when
   *  left out. */
  here?: () => Promise<readonly string[]>
  /** The projects that could not move, for the library's heading "On this device". */
  onThisDevice?: (projectIds: readonly string[]) => void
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

/**
 * This browser's own projects that are not on the account, the least recently worked on first,
 * so they arrive in the library's own order, then those in its Trash: the default project too while it holds writing made before projects
 * existed. A project linked to the server (`sharedId`) is not among them: it is on the account
 * already, and becomes its copy there (`live.adopt`), or it is another account's.
 */
export async function projectsHere(storage: Pick<StudioStorage, 'projects' | 'documents' | 'projectTrash'>): Promise<string[]> {
  const [stored, summaries] = await Promise.all([storage.projects.list(), storage.documents.list()])
  const holding = new Set(summaries.map((summary) => projectIdOf(summary)))
  const own = withDefaultProject(stored)
    .filter((project) => project.sharedId === undefined && (!isDefaultProject(project.id) || holding.has(project.id)))
    .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
  const trashed = storage.projectTrash.listProjectTrash().filter((record) => record.state === 'trashed')
  return [...own.map((project) => project.id), ...trashed.map((record) => record.id)]
}

/**
 * THE NOTEBOOK ON THE ACCOUNT (ADR 0262), opened from this device's copy of it, with or without a
 * connection. False where it is open already and where there is no copy here yet: what is written before
 * one comes goes to it by the mover, as any work made here does. Its id is the server's own sum
 * (`keyedProjectId`, `apps/share`), so nothing is asked for to know it.
 */
export async function openHomeHere(
  { live, sharedCopies }: Pick<StudioStorage, 'live' | 'sharedCopies'>,
  person: { id: string; name: string },
  isOpen: (sharedId: string) => boolean,
): Promise<boolean> {
  const id = await homeIdOf(person.id)
  const open = isOpen(id)
  if (!open && (!(await sharedCopies.get(person.id, id).catch(() => undefined)) || !(await live.open(id, person.id, person.name)).ok)) return false
  live.keepOnly(id)
  return !open
}

export async function homeIdOf(personId: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${personId}\n${HOME_CREATE_KEY}`))
  const bytes = new Uint8Array(digest).slice(0, 16)
  bytes[6] = (bytes[6]! & 0x0f) | 0x80
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-')
}

function readLists(viewState: StudioStorage['viewState'], key: string): Record<string, string[]> {
  try {
    const parsed = JSON.parse(viewState.get(key) ?? '{}') as unknown
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? (parsed as Record<string, string[]>) : {}
  } catch {
    return {}
  }
}

type Refusal = Extract<AccountMove, { ok: false }>

/** The one sentence for the projects a round of moves could not send (`moving-work-to-the-account.md`,
 *  Differences): the limit's, when the account is full; the project's own when it alone is too
 *  large; else the record's row 2. */
function refusalWords(refusals: readonly { outcome: Refusal; name: string }[]): string {
  if (refusals.every(({ outcome }) => outcome.reason === 'storage-full')) return limitMessage({ error: 'storage-full' }) ?? SOME_DID_NOT_MOVE
  const [only] = refusals
  if (refusals.length === 1 && only && only.outcome.reason === 'too-large' && only.name !== '') return `${only.name} is too large to upload to your account.`
  return SOME_DID_NOT_MOVE
}

export function createAccountMover(deps: AccountMoverDeps): AccountMover {
  const { person, viewState } = deps
  let stopped = false
  let draining: Promise<void> | null = null
  let timer: ReturnType<typeof setTimeout> | null = null
  let retryMs = RETRY_FIRST_MS

  const listOf = (key: string): string[] => readLists(viewState, key)[person.id] ?? []
  const setList = (key: string, ids: readonly string[]): void => {
    const { [person.id]: _mine, ...others } = readLists(viewState, key)
    viewState.set(key, JSON.stringify(ids.length > 0 ? { ...others, [person.id]: ids } : others))
  }
  const waiting = (): string[] => listOf(WAITING_KEY)
  const leaveWaiting = (projectId: string): void => setList(WAITING_KEY, waiting().filter((id) => id !== projectId))
  const refusedHere = (): string[] => listOf(REFUSED_KEY)
  const setRefused = (projectId: string, refused: boolean): void => {
    const others = refusedHere().filter((id) => id !== projectId)
    const next = refused ? [...others, projectId] : others
    if (next.length === refusedHere().length && next.every((id) => refusedHere().includes(id))) return
    setList(REFUSED_KEY, next)
    deps.onThisDevice?.(next)
  }
  // Refused at an earlier start: tried again silently, since the heading says where they are.
  const quietly = new Set(refusedHere())
  deps.onThisDevice?.(refusedHere())

  /** One project's move; its refusal is kept for the heading, and handed back to be said. */
  async function moveOne(projectId: string): Promise<{ outcome: AccountMove; say: { outcome: Refusal; name: string } | null }> {
    const outcome = await deps.live.moveToAccount(projectId, person)
    if (stopped) return { outcome, say: null }
    if (outcome.ok) {
      leaveWaiting(projectId)
      setRefused(projectId, false)
      deps.moved(projectId, outcome.sharedId)
      if (outcome.withheld !== undefined) deps.refused(outcome.withheld, null)
      return { outcome, say: null }
    }
    if (outcome.reason === 'unreachable') return { outcome, say: null }
    leaveWaiting(projectId)
    if (outcome.reason === 'gone') {
      setRefused(projectId, false)
      return { outcome, say: null }
    }
    setRefused(projectId, true)
    const said = quietly.has(projectId)
    quietly.delete(projectId)
    return { outcome, say: said ? null : { outcome, name: deps.nameOf(projectId) } }
  }

  function later(): void {
    if (timer !== null || stopped) return
    timer = setTimeout(() => {
      timer = null
      kick()
    }, retryMs)
    retryMs = Math.min(retryMs * 2, RETRY_MOST_MS)
  }

  /** The refused projects of this round, said in one notice with Try again. */
  function tell(refusals: readonly { projectId: string; outcome: Refusal; name: string }[]): void {
    if (refusals.length === 0 || stopped) return
    const ids = refusals.map(({ projectId }) => projectId)
    deps.refused(refusalWords(refusals), () => tryAgain(ids))
  }

  function tryAgain(projectIds: readonly string[]): void {
    if (stopped) return
    const kept = refusedHere()
    const again = projectIds.filter((id) => kept.includes(id) && !waiting().includes(id))
    if (again.length === 0) return
    setList(WAITING_KEY, [...waiting(), ...again])
    retryMs = RETRY_FIRST_MS
    kick()
  }

  async function drain(): Promise<void> {
    const refusals: { projectId: string; outcome: Refusal; name: string }[] = []
    try {
      for (const projectId of waiting()) {
        if (stopped) return
        const { outcome, say } = await moveOne(projectId)
        if (say) refusals.push({ projectId, ...say })
        if (!outcome.ok && outcome.reason === 'unreachable') {
          later()
          return
        }
      }
      retryMs = RETRY_FIRST_MS
    } finally {
      tell(refusals)
    }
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

  // What waited from an earlier visit goes now, then every project of this browser's own that is
  // not on the account yet: the refused ones last, the others in the order `here` gives.
  void (async () => {
    const here = deps.here ? await deps.here().catch((): null => null) : null
    if (stopped) return
    if (here === null) {
      kick()
      return
    }
    const queued = new Set(waiting())
    const refused = new Set(refusedHere())
    const fresh = here.filter((id) => !queued.has(id) && !refused.has(id))
    const again = here.filter((id) => !queued.has(id) && refused.has(id))
    // A refused project no longer here (moved from another tab, or deleted) leaves the heading.
    for (const id of refused) if (!here.includes(id)) setRefused(id, false)
    if (fresh.length + again.length > 0) setList(WAITING_KEY, [...waiting(), ...fresh, ...again])
    kick()
  })()

  return {
    made(projectId) {
      if (stopped) return
      if (!waiting().includes(projectId)) setList(WAITING_KEY, [...waiting(), projectId])
      kick()
    },
    async move(projectId) {
      const { outcome, say } = await moveOne(projectId)
      if (say) tell([{ projectId, ...say }])
      return outcome
    },
    stop() {
      stopped = true
      if (timer !== null) clearTimeout(timer)
      timer = null
      stopListening()
    },
  }
}
