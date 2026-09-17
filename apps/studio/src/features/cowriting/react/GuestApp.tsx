/**
 * The whole guest life, from a link to the page to the end (T1-3b, ADR 0235). Reached
 * only by dynamic `import()` from `main.tsx` when the URL is a co-writing link
 * (`parseLiveLink`, `@katib/core/liveSession`) — nothing here is loaded for the writer's
 * own boot.
 *
 * Isolation by construction: this file and everything it renders imports nothing from
 * `shared/persistence`, and touches no browser storage — guarded statically and at
 * runtime by `guestIsolation.test.ts`. There is no `StudioProvider` here, no repository,
 * no crash backup: a guest's browser keeps nothing when the visit ends (ADR 0235 §5).
 *
 * Precedent: Google Docs' and Excalidraw's own open-by-link arrival, cited in
 * `research/a-link-that-lets-a-guest-work.md`.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CoWritingEndReason, CoWritingJoinError, CoWritingSession, GuestSeed } from '../session'
import { GuestArrival } from './GuestArrival'
import { GuestEnded } from './GuestEnded'
import { GuestPage } from './GuestPage'

type Phase = 'arrival' | 'connecting' | 'page' | 'ended'

const DEFAULT_RELAY_URL =
  (import.meta.env.VITE_SHARE_RELAY_URL as string | undefined) ?? 'wss://share.katibstudio.com'

export function GuestApp({ sessionId, keyBytes }: { sessionId: string; keyBytes: Uint8Array }) {
  const [phase, setPhase] = useState<Phase>('arrival')
  const [session, setSession] = useState<CoWritingSession | null>(null)
  const [seed, setSeed] = useState<GuestSeed | null>(null)
  const [endReason, setEndReason] = useState<CoWritingEndReason | null>(null)
  const sessionRef = useRef<CoWritingSession | null>(null)

  const handleContinue = useCallback(async (name: string) => {
    setPhase('connecting')
    // `CoWritingJoinError` is read off this SAME dynamic import, never a static one —
    // a top-level `import { CoWritingJoinError } from '../session'` would pull the
    // whole engine into the guest's own arrival chunk, exactly what the dynamic
    // boundary below exists to avoid (`guestIsolation.test.tsx`'s static walk, and
    // `startupChunks.test.ts`, both hold the engine to on-demand only).
    let JoinError: typeof CoWritingJoinError | undefined
    try {
      const engine = await import('../session')
      JoinError = engine.CoWritingJoinError
      const joined = await engine.joinCoWriting({ relayUrl: DEFAULT_RELAY_URL, name, sessionId, keyBytes })
      const initial = joined.session.snapshot()
      if (initial.status === 'ended') {
        joined.session.detach()
        setEndReason(initial.endReason)
        setPhase('ended')
        return
      }
      sessionRef.current = joined.session
      setSession(joined.session)
      setSeed(joined.seed)
      setPhase('page')
    } catch (error) {
      // The relay refuses a join at once (full, no-session, a wrong secret) —
      // `joinCoWriting` rejects with the actual reason rather than ever resolving
      // an already-ended session, so it is read here, not assumed. Anything else
      // (the socket never opening, a timed-out wait) falls back to the one plain
      // sentence `GuestEnded` has for "something went wrong."
      setEndReason(JoinError && error instanceof JoinError ? error.reason : 'failed')
      setPhase('ended')
    }
  }, [sessionId, keyBytes])

  // Watch the session end from under the guest — the host ending it, the host going
  // quiet past the grace window, the clock running out. Dropped along with `session`
  // and `seed` the instant it happens: nothing about the document may outlive this page.
  // `session.detach()` is NOT called here — `GuestPage`'s own unmount cleanup does that
  // the moment `session`/`seed` go to `null` below and it comes down; calling it again
  // here would detach the same session twice.
  useEffect(() => {
    if (!session) return
    const checkEnded = () => {
      const current = session.snapshot()
      if (current.status !== 'ended') return
      sessionRef.current = null
      setSession(null)
      setSeed(null)
      setEndReason(current.endReason)
      setPhase('ended')
    }
    checkEnded()
    return session.subscribe(checkEnded)
  }, [session])

  const handleLeave = useCallback(() => {
    const active = sessionRef.current
    if (!active) return
    active.end()
    // See the effect above: `GuestPage` detaches on its own way out.
    sessionRef.current = null
    setSession(null)
    setSeed(null)
    setEndReason('you-left')
    setPhase('ended')
  }, [])

  if (phase === 'arrival') return <GuestArrival onContinue={handleContinue} />
  if (phase === 'connecting') return <p role="status">Connecting…</p>
  if (phase === 'page' && session && seed) {
    return <GuestPage session={session} seed={seed} onLeave={handleLeave} />
  }
  return <GuestEnded reason={endReason} />
}
