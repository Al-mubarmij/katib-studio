/**
 * The writer's own side of a co-writing session (T1-3b, ADR 0235). One session at a
 * time, bound to the document it was started on — closing that document, opening a
 * different one, or the page itself unmounting all end it the same way an explicit
 * `end()` does. No menu, no command, no visible chrome: T1-4 wires a real trigger to
 * `start`/`end` and reads `snapshot`/`link` for the surfaces it builds; this hook only
 * keeps the session alive and reaches the writer's live page through
 * `ProseCanvasWiring.onViewReady` (`useProseCanvas.ts`).
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { EditorView } from 'prosemirror-view'
import type { CoWritingSession, CoWritingSnapshot } from '../session'

export interface CoWritingHost {
  /** `null` until a session exists — there is nothing to report before `start`. */
  snapshot: CoWritingSnapshot | null
  link: string | null
  start: (name: string) => Promise<void>
  end: () => void
  /** Wire this into `ProseCanvasWiring.onViewReady` so a session begun here can reach
   *  the writer's own live page. */
  onViewReady: (view: EditorView | null) => void
}

export interface UseCoWritingHostOptions {
  /** The document a session may be bound to. */
  documentId: string | null
  relayUrl?: string
  appOrigin?: string
}

const NEVER_CHANGES = (): (() => void) => () => {}
const NOTHING = (): null => null

export function useCoWritingHost({
  documentId,
  relayUrl = (import.meta.env.VITE_SHARE_RELAY_URL as string | undefined) ?? 'wss://share.katibstudio.com',
  appOrigin = typeof window !== 'undefined' ? window.location.origin : '',
}: UseCoWritingHostOptions): CoWritingHost {
  const [session, setSession] = useState<CoWritingSession | null>(null)
  const sessionRef = useRef<CoWritingSession | null>(null)
  const startingRef = useRef(false)
  const viewRef = useRef<EditorView | null>(null)
  const documentIdRef = useRef(documentId)
  documentIdRef.current = documentId

  const subscribe = useCallback(
    (listener: () => void) => (session ? session.subscribe(listener) : NEVER_CHANGES()),
    [session],
  )
  const getSnapshot = useCallback(() => (session ? session.snapshot() : null), [session])
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, NOTHING)

  const end = useCallback(() => {
    const active = sessionRef.current
    if (!active) return
    sessionRef.current = null
    setSession(null)
    active.end()
    active.detach()
  }, [])

  const start = useCallback(
    async (name: string) => {
      if (sessionRef.current || startingRef.current) return
      const view = viewRef.current
      if (!view) throw new Error('No open document to write together on.')
      const boundTo = documentIdRef.current
      startingRef.current = true
      try {
        const { hostCoWriting } = await import('../session')
        const created = await hostCoWriting({ relayUrl, name, appOrigin })
        // The document could have closed, or a different one opened, while the engine
        // was connecting — never attach a session to a page it was not started on.
        if (documentIdRef.current !== boundTo || viewRef.current !== view) {
          created.end()
          created.detach()
          return
        }
        created.attach(view)
        sessionRef.current = created
        setSession(created)
      } finally {
        startingRef.current = false
      }
    },
    [relayUrl, appOrigin],
  )

  // Leaving the document — closing it, or opening a different one — ends whatever
  // session was running on it (ADR 0235: one session at a time, bound to its document).
  useEffect(() => () => end(), [documentId, end])

  const onViewReady = useCallback(
    (view: EditorView | null) => {
      viewRef.current = view
      // The page this session was serving just went away — unmounting the editor ends
      // the session the same way leaving the document does.
      if (!view) end()
    },
    [end],
  )

  return { snapshot, link: session?.link ?? null, start, end, onViewReady }
}
