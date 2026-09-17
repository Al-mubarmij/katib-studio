/**
 * The guest's own page (T1-3b, ADR 0235). Same schema, same plugin stack, same classes
 * and stylesheet the writer's own manuscript canvas uses (`useProseCanvas.ts`) — a guest
 * should not be able to tell this page apart from the host's by looking. What this file
 * leaves out is everything `useProseCanvas.ts` adds for the STUDIO side: no `onChange`
 * out, no patch-in, no undo routing, no crash backup, no save of any kind — a guest's
 * browser keeps nothing (ADR 0235 §5), so none of that plumbing exists here to write to.
 *
 * `session.attach(view)` reconfigures the view's plugins itself ONLY for the host —
 * the writer's own canvas already exists before a session starts. A guest's page is
 * built fresh for the session, so `session.plugins()` (the collab plugin, the remote
 * carets plugin) has to be in the state THIS FILE creates the view with, the same way
 * `session.test.ts`'s own `attachGuest` helper does it — `attach()` only wraps
 * `dispatchTransaction` for a guest and calls it done. Getting this backwards throws
 * `prosemirror-collab`'s `getVersion` on the first confirmed step — the exact defect
 * `hostAndGuestTogether.test.tsx` (real engine, real host, real guest) caught.
 *
 * The schema and the structural-safety plugins come from `@/shared/canvas/` rather than
 * `pages/editor/canvas/` directly — FSD (ADR 0002) puts a `features/` file below
 * `pages/`, and `@/shared/canvas/keymap.ts`'s own header explains the split: this is
 * exactly the chrome-free half of `canvasPlugins()` the studio's own page also runs, so
 * the guest meets the identical structural refusals with no chrome to draw.
 *
 * Precedent: the studio's own manuscript canvas (ADR 0014) — the exact form this page
 * transcribes, schema and stylesheet both.
 */
import { useEffect, useRef } from 'react'
import { Node as ProseNode } from 'prosemirror-model'
import { EditorState } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { baseCanvasPlugins } from '@/shared/canvas/keymap'
import { canvasSchema } from '@/shared/canvas/schema'
import '@/shared/canvas/canvasStyles.css'
import type { CoWritingSession, GuestSeed } from '../session'
import { GuestPeopleStrip } from './GuestPeopleStrip'

export function GuestPage({
  session,
  seed,
  onLeave,
}: {
  session: CoWritingSession
  seed: GuestSeed
  onLeave: () => void
}) {
  const mountRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const view = new EditorView(mount, {
      state: EditorState.create({
        doc: ProseNode.fromJSON(canvasSchema, seed.doc),
        // `session.plugins()` (memoized) must be in the view from the start — see this
        // file's own header. `attach()` below reconfigures a HOST's already-existing
        // view; it does not add anything here.
        plugins: [...baseCanvasPlugins(), ...session.plugins()],
      }),
    })
    session.attach(view)
    return () => {
      session.detach()
      view.destroy()
    }
    // `session` and `seed` are each fixed for this page's whole life — GuestApp mounts
    // one `GuestPage` per join and never changes either prop underneath it.
  }, [session, seed])

  return (
    <div className="cowriting-guest-page">
      <GuestPeopleStrip session={session} onLeave={onLeave} />
      <div className="pc-editor" ref={mountRef} />
    </div>
  )
}
