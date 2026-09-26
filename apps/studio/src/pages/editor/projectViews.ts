/**
 * The four project views a writer OPENS from the tree, Names and terms, Keywords, the
 * Brief and the Sequence, behind one module boundary, so they arrive as one chunk on the
 * first open and not before (ADR 0129's method, ADR 0188).
 *
 * The shape `handoffSurfaces.ts` set for the hand-off views: they are neighbours, each a
 * project row in the tree that replaces the page while it shows, so one boundary is one
 * fetch. None is shown when a document opens, and a Format whose project type declares
 * none of them never fetches any.
 *
 * Nothing here is a surface of its own: this file re-exports and holds no markup, which
 * is why it is a `.ts` and carries no `Precedent:` line; each view keeps its own.
 */
export { TermsView } from './terms/TermsView'
export { KeywordBoardView } from './keywords/KeywordBoardView'
export { BriefView } from './brief/BriefView'
export { SequenceView } from './sequence/SequenceView'
