/**
 * The read lenses — Skim, Coverage, Reels, the teleprompter, Preview in both its frames
 * and Side by side — behind one module boundary, so they arrive on the first press of a
 * lens and not before (ADR 0188).
 *
 * They are one family in the code already: `pressReadLens` treats them as one, only one
 * can be up at a time, and each is a way of READING the page rather than writing it. A
 * writer who never leaves the canvas never downloads any of them.
 *
 * A re-export module, not a surface: no markup here, so no `Precedent:` line — each lens
 * carries its own.
 */
export { SkimView } from './SkimView'
export { CoverageView } from './CoverageView'
export { ReelsLens } from './ReelsLens'
export { TeleprompterLens } from './TeleprompterLens'
export { PreviewLens } from './PreviewLens'
export { SideBySideLens } from './SideBySideLens'
export { AdCardLens } from './AdCardLens'
