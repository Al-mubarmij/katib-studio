/**
 * Three project views a writer OPENS from the tree, Keywords, the Brief and the Sequence, and
 * the card a view with no data shows, behind one module boundary, so they arrive as one chunk
 * on the first open and not before (ADR 0129's method, ADR 0188).
 *
 * The shape `handoffSurfaces.ts` set for the hand-off views: they are neighbours, each a
 * project row in the tree that replaces the page while it shows, so one boundary is one
 * fetch. None is shown when a document opens, and a Format whose project type declares
 * none of them never fetches any. Names and terms stood here too until its names had pages of
 * their own (ADR 0257 VD-2); it is a chunk of its own since.
 *
 * Nothing here is a surface of its own: this file re-exports and holds no markup, which
 * is why it is a `.ts` and carries no `Precedent:` line; each view keeps its own.
 */
export { KeywordBoardView } from './keywords/KeywordBoardView'
export { BriefView } from './brief/BriefView'
export { SequenceView } from './sequence/SequenceView'
export { ProjectNodeView } from './ProjectNodeView'
