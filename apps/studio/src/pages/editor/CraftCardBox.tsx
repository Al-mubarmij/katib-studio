import type { ReactNode } from 'react'
import { Bidi } from '@katib/ui'

/**
 * THE CRAFT DRAWER'S CARD — one shape, in one module.
 *
 * It sat inside `CraftTab.tsx` until ADR 0180 moved Ideate behind a lazy boundary.
 * Two panels use it now — Ideate, which downloads on demand, and Memory, which does
 * not — and a component defined in the parent module and passed down would have
 * pinned the parent's whole import graph into the child chunk. So the shared piece
 * gets its own module, which both chunks may reach without dragging anything else.
 *
 * Precedent: research/craft-assistant-panels.md — this is the Inspector's own card
 * shape, so the dock reads as one thing.
 */
export function CraftCardBox({ title, about, children }: { title: string; about?: string; children: ReactNode }) {
  return (
    <section className="ed-insp-card" aria-label={[title, about].filter(Boolean).join(' ')}>
      <h3 className="w-card-title ed-insp-card-title">
        {title}
        {about ? <> <Bidi>{about}</Bidi></> : null}
      </h3>
      {children}
    </section>
  )
}
