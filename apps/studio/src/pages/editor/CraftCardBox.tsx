import type { ReactNode } from 'react'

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
export function CraftCardBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="ed-insp-card" aria-label={title}>
      <h3 className="w-card-title ed-insp-card-title">{title}</h3>
      {children}
    </section>
  )
}
