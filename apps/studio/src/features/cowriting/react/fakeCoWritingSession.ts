/**
 * A `CoWritingSession` this unit controls, for every test in this folder — the engine
 * (T1-3a) is a sibling unit and does not exist yet (`../session.ts` throws). Nothing
 * here is shipped: it is the fake both the guest tree and the host hook are proven
 * against, so the real engine only has to satisfy the same pinned shape at merge.
 */
import type { Plugin } from 'prosemirror-state'
import type { EditorView } from 'prosemirror-view'
import type {
  CoWritingEndReason,
  CoWritingPerson,
  CoWritingSession,
  CoWritingSnapshot,
  CoWritingStatus,
} from '../session'

const CONNECTING_SNAPSHOT: CoWritingSnapshot = { status: 'connecting', endReason: null, people: [] }

export class FakeCoWritingSession implements CoWritingSession {
  readonly role: 'host' | 'guest'
  link: string | null

  /** Test-visible call log — every assertion in this unit's tests reads these. */
  readonly attachedViews: EditorView[] = []
  readonly setNameCalls: string[] = []
  detachCount = 0
  endCount = 0

  private current: CoWritingSnapshot
  private readonly listeners = new Set<() => void>()
  private readonly ownPlugins: Plugin[]

  constructor(options: {
    role: 'host' | 'guest'
    link?: string | null
    snapshot?: CoWritingSnapshot
    plugins?: Plugin[]
  }) {
    this.role = options.role
    this.link = options.link ?? null
    this.current = options.snapshot ?? CONNECTING_SNAPSHOT
    this.ownPlugins = options.plugins ?? []
  }

  snapshot(): CoWritingSnapshot {
    return this.current
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  plugins(): Plugin[] {
    return this.ownPlugins
  }

  attach(view: EditorView): void {
    this.attachedViews.push(view)
  }

  detach(): void {
    this.detachCount += 1
  }

  setName(name: string): void {
    this.setNameCalls.push(name)
  }

  end(): void {
    this.endCount += 1
  }

  /** Test control: push a new snapshot and notify every subscriber, exactly once. */
  emit(next: CoWritingSnapshot): void {
    this.current = next
    for (const listener of this.listeners) listener()
  }

  /** A one-field nudge on top of whatever the fake currently holds. */
  patch(over: Partial<CoWritingSnapshot>): void {
    this.emit({ ...this.current, ...over })
  }
}

/** The people list shorthand every test reaches for. */
export function person(over: Partial<CoWritingPerson> & { peer: string; name: string }): CoWritingPerson {
  return { colorIndex: 0, isHost: false, isYou: false, anchor: null, head: null, ...over }
}

export function endedSnapshot(reason: CoWritingEndReason): CoWritingSnapshot {
  return { status: 'ended', endReason: reason, people: [] }
}

export function liveSnapshot(people: CoWritingPerson[]): CoWritingSnapshot {
  const status: CoWritingStatus = 'live'
  return { status, endReason: null, people }
}
