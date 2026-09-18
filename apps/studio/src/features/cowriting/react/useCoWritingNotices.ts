/**
 * The three notices ADR 0235 decides for the writer's own side (T1-4): someone
 * arriving, someone leaving, and the whole thing ending — reported through the
 * studio's one notice slot (`features/session/notice.ts`), the same mechanism every
 * other background event already uses (`StudioProvider.tsx`'s "Link recorded; source
 * not checked."), never a bespoke toast of its own.
 *
 * Read from `useCoWritingHost`'s own `snapshot`, which already updates on every
 * `hello`/`peer-joined`/`peer-left`/presence frame — this hook only turns that stream
 * into three sentences, exactly once per real event:
 *
 *  - a peer is announced once it has a NAME to say, not the instant it appears with
 *    none (`onPeerJoined` seeds an empty name; `hello` enriches it moments later,
 *    `session.ts`) — saying "{name} is here." with a blank name would break
 *    `ai-writing-signs.md`'s "say the one thing, once, plainly";
 *  - a peer's name is remembered so the leaving notice can still say it after the
 *    snapshot has already forgotten the peer;
 *  - "Writing together ended." fires once on the live-to-gone transition, whatever
 *    caused it (an explicit End, closing the document, leaving the editor) — the brief
 *    asks for exactly the last of these to be surfaced, and they all end the session
 *    the same way (`useCoWritingHost.ts`'s `end()`), so one check catches all three.
 *
 * Meant to run for the session's whole life, not only while a surface is open — mount
 * it once from something that stays mounted after its first open, the same "ever
 * opened" latch Preferences and Help already use (`AppShell.tsx`).
 */
import { useEffect, useRef } from 'react'
import { infoNotice, type Notice } from '@/features/session/notice'
import type { CoWritingHost } from './useCoWritingHost'

export function useCoWritingNotices(host: CoWritingHost, showNotice: (notice: Notice) => void): void {
  const knownNames = useRef<Map<string, string>>(new Map())
  const wasLive = useRef(false)

  useEffect(() => {
    const snapshot = host.snapshot
    if (!snapshot) {
      if (wasLive.current) showNotice(infoNotice('Writing together ended.'))
      wasLive.current = false
      knownNames.current = new Map()
      return
    }
    wasLive.current = true

    const others = snapshot.people.filter((who) => !who.isYou)
    const stillHere = new Set<string>()
    for (const who of others) {
      if (who.name === '') continue // not enriched yet — wait for `hello` before naming them
      stillHere.add(who.peer)
      if (!knownNames.current.has(who.peer)) {
        knownNames.current.set(who.peer, who.name)
        showNotice(infoNotice(`${who.name} is here.`))
      }
    }
    for (const [peer, name] of knownNames.current) {
      if (!stillHere.has(peer)) {
        knownNames.current.delete(peer)
        showNotice(infoNotice(`${name} left.`))
      }
    }
  }, [host.snapshot, showNotice])
}
