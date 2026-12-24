/**
 * WHAT EACH LINE RESTS ON (ADR 0257 VD-15), what the desk and a phone share of it: the mark after words
 * that need a source, the act that puts it there, and the line that says what the selected words rest
 * on. The desk's rows are `sourcesGroup.tsx`. What a mark is, and what is read off it, is core's
 * (`sourceNeeds.ts`, `sourcesOfLines.ts`); a phone's are `pages/phone/phoneSourceNeeds.tsx`.
 *
 * Precedent: `reference/patterns/a-claim-that-needs-its-source.md` (Wikipedia's "citation needed",
 * Zotero's item types).
 *
 * Fetched with the first mark, the first linked words selected, or the act; never at the start
 * (ADR 0129).
 */
import { dayOf, markSourceNeed, needAt, needSays, restsOn, type Section, type SourceNeed, type StudioDocument } from '@katib/core'
import { MATERIAL_KINDS } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import type { Notice } from '@/features/session/notice'
import { speaksTheInterface } from './canvas/sectionTools'
import type { CanvasBodySelection } from './canvas/useProseCanvas'

export { findSourceNeeds, needSays, removeSourceNeed, setSourceNeedReason } from '@katib/core'

export const NEEDS_A_SOURCE = 'Needs a source'
export const ADD_A_REASON = 'Add a reason'

/** The mark, after the last of its words: a press opens its row, as the guide after a word does. */
export function sourceNeedMark(need: SourceNeed, onOpen: (at: { x: number; y: number }) => void): HTMLElement {
  // Text in the line, not a <button>: a line may break on either side of one of those, and the comma
  // after the mark fell alone to the next line.
  const button = document.createElement('span')
  button.setAttribute('role', 'button')
  button.className = 'ed-needs-source'
  button.tabIndex = -1
  speaksTheInterface(button)
  button.textContent = '[needs a source]'
  button.title = `${needSays(need)} — open in Properties`
  button.setAttribute('aria-label', `${NEEDS_A_SOURCE}: ${button.title}`)
  button.addEventListener('mousedown', (event) => {
    // Never let the press throw the caret out of a sentence.
    event.preventDefault()
    onOpen({ x: event.clientX, y: event.clientY })
  })
  return button
}

/** Mark the selected words, in one step of Undo, and offer the reason; words marked already show
 *  the mark they have. */
export function markWords(
  { sectionId, start, end }: CanvasBodySelection,
  seam: {
    document: StudioDocument
    apply: (run: (doc: StudioDocument) => StudioDocument) => void
    say: (notice: Notice) => void
    reveal: (id: string, focus: boolean) => void
  },
): void {
  const already = needAt(seam.document, sectionId, start, end)
  if (already) return seam.reveal(already.id, false)
  const id = crypto.randomUUID()
  seam.apply((doc) => markSourceNeed(doc, sectionId, start, end, { id, on: dayOf(Date.now()) }))
  seam.say({ kind: 'info', text: 'Marked as needing a source.', action: { label: ADD_A_REASON, run: () => seam.reveal(id, true) } })
}

/** "Rests on an interview and a report", for the words selected in this section. */
export function useRestsOn(section: Section, selection: CanvasBodySelection | null | undefined): string | null {
  const { activeDocument } = useStudio()
  if (!activeDocument || selection?.sectionId !== section.id) return null
  const said = restsOn(activeDocument, section.id, selection.start, selection.end, MATERIAL_KINDS)
  return said && `Rests on ${said}`
}
