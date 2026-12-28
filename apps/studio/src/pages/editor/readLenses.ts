/**
 * The read lenses — the Outline, Reels, the teleprompter, Preview in both its frames and
 * Side by side — behind one module boundary, so they arrive on the first press of a
 * lens and not before (ADR 0188).
 *
 * They are one family in the code already: `pressReadLens` treats them as one, only one
 * can be up at a time, and each is a way of READING the page rather than writing it. A
 * writer who never leaves the canvas never downloads any of them.
 *
 * A re-export module, not a surface: no markup here, so no `Precedent:` line — each lens
 * carries its own.
 */
export { OutlineView } from './OutlineView'
export { ReelsLens } from './ReelsLens'
export { TeleprompterLens } from './TeleprompterLens'
export { PreviewLens } from './PreviewLens'
export { SideBySideLens } from './SideBySideLens'
export { AdCardLens } from './AdCardLens'
// What a phone's full screens draw over (`pages/phone/fullScreens.tsx`, the phone design's
// §6.17 to §6.19): the same prompter, preview and alternatives, with the phone's controls.
export { usePrompter, PrompterStage, RehearsalBar, type Prompter, type SeveralRead } from './TeleprompterLens'
export { usePreview, PreviewStage, LAYER_LABEL, NOTHING_TO_PREVIEW, type Preview } from './PreviewLens'
export { useSideBySide, reasonFor, type SideBySideRow } from './SideBySideLens'
export { AdCard } from './AdCardLens'
export { PROMPTER_TYPE, SIZE_MAX_PT, SIZE_MIN_PT, VIEW_CHOICES, stepSizePt, type ViewChoiceId } from './teleprompterView'
