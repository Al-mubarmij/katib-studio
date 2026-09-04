/**
 * The three project-node surfaces a writer OPENS — Packaging, Deliverables and Hand off
 * — behind one module boundary, so they arrive as one chunk on the first open and not
 * before (ADR 0185).
 *
 * Why one module and not three: they are neighbours. A writer moving between Packaging,
 * the deliverable pages and Hand off crosses them in the same sitting, and they share
 * the hand-off engine underneath (`publish.ts` and what it pulls), so three boundaries
 * would mean three round trips for one piece of work and a shared chunk in the middle.
 * One boundary is one fetch.
 *
 * Nothing here is a surface of its own: this file re-exports and holds no markup, which
 * is why it is a `.ts` and carries no `Precedent:` line — each view keeps its own.
 */
export { PackagingView } from './packaging/PackagingView'
export { DeliverablesView } from './deliverables/DeliverablesView'
export { PublishView } from './publish/PublishView'
