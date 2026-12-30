/**
 * Precedent: reference/patterns/acting-on-words-selected-in-a-source.md, the acts that
 * appear at words selected in the source (Zotero's reader popup: under the words, centred,
 * above when there is no room, 20px inside the edges); and
 * reference/patterns/linking-a-passage-to-the-writing.md, the band a waiting link takes
 * the selected words in, with the words it waits on quoted as
 * reference/patterns/a-materials-own-page.md quotes a passage (Elements row 5).
 */
/**
 * WHAT ACTS ON WORDS SELECTED IN A SOURCE (ADR 0244 §3 and §5), out of the reader and
 * fetched the first time either shows (ADR 0129's budget), as Find's bar is: the acts at
 * the words ("+ keyword" and "Insert into the writing"), and the band a link from the
 * writing waits in until the writer selects the words it rests on. A writer who only reads
 * a source never loads them.
 */
import { Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { type MarkedPassage, type MaterialItem } from '@katib/core'
import { Bidi } from '@katib/ui'
import { answerKey, keyAnswered } from '@/shared/answeredKeys'
import { KeywordField } from '../KeywordField'
import { InsertPassageButton } from './InsertPassageButton'
import type { MaterialReaderProps, PageSelection } from './MaterialReader'
import { rangeAt } from './pageText'
import { useType } from '../typeParts'
import { useWrites } from '@/shared/projectLimit'

/* ---- the pending link target: "Linking from the script" ----------------------- */

/** Shown only while a link waits for its source's words, and gone the moment it is made or cancelled. */
export function LinkingBanner({
  documentWord,
  target,
  selection,
  onLink,
  onCancel,
}: {
  documentWord: string
  target: MaterialReaderProps['passageTarget']
  selection: PageSelection | null
  onLink: (selection: PageSelection) => void
  onCancel: () => void
}) {
  const edits = useWrites()
  return target ? (
    <div className="mr-target" role="status">
      <p className="w-label mr-target__label">Linking from the {documentWord}</p>
      <p className="mr-target__quote">
        <Bidi className="w-prose">“{target.quote}”</Bidi>
      </p>
      <p className="w-note mr-target__how">Select the words in this source that those words rest on, then link them.</p>
      <div className="mr-target__actions">
        <button
          type="button"
          className="ed-control ed-control--accent"
          {...edits.press(() => {
            if (selection) onLink(selection)
          }, !selection)}
        >
          Link selection
        </button>
        <button type="button" className="ed-control" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  ) : null
}

/* ---- the acts at the selection: a keyword, and Insert (ADR 0228, ADR 0230) -------- */

/** The gap between the words and the acts: the menus' own gap under their button (`menubar.css`). */
const ACTS_GAP_PX = 4
/** Zotero's popup keeps 20px inside the reader's edges (`ViewPopup`, `padding={20}`). */
const ACTS_EDGE_PX = 20

/**
 * Where the acts stand in the scroller's own content box: under the words, centred on
 * them, above when there is no room under them, and never nearer the edges than
 * Zotero's 20px (`patterns/acting-on-words-selected-in-a-source.md`). In the content box,
 * so they scroll with the words.
 */
function actsPlace(scroller: HTMLElement, words: Range, acts: HTMLElement): CSSProperties {
  const rects = words.getClientRects()
  const first = rects[0]
  const last = rects[rects.length - 1]
  if (!first || !last) return {}
  const box = scroller.getBoundingClientRect()
  const all = words.getBoundingClientRect()
  const height = acts.offsetHeight
  const width = acts.offsetWidth
  const below = last.bottom + ACTS_GAP_PX
  const top =
    below + height > box.bottom && first.top - ACTS_GAP_PX - height >= box.top
      ? first.top - ACTS_GAP_PX - height
      : below
  const centre = all.left + all.width / 2 - box.left
  const room = scroller.clientWidth
  const left = Math.max(ACTS_EDGE_PX, Math.min(room - ACTS_EDGE_PX - width, centre - width / 2))
  const rtl = getComputedStyle(acts).direction === 'rtl'
  return {
    '--mr-acts-top': `${Math.round(top - box.top + scroller.scrollTop)}px`,
    // A table's page goes sideways too, and the acts go with its words.
    '--mr-acts-start': `${Math.round(rtl ? room - left - width - scroller.scrollLeft : left + scroller.scrollLeft)}px`,
  } as CSSProperties
}

/**
 * The acts on the words in hand, at the words (the linking record's row 59): the keyword
 * (the studio's mark, ADR 0228) and "Insert into the writing" (Zotero's "Add to Note",
 * ADR 0230). Shown while words are in hand in the text, read or edited; gone when the selection in
 * the page collapses, on Escape, and once the words are in the writing.
 */
export function SelectionActs({
  material,
  idPrefix,
  scrollerRef,
  selection,
  onDismiss,
  marked,
  suggestions,
  onMarkPassage,
  onUnmarkPassage,
  onInsertPassage,
  insertUnavailableReason,
}: {
  material: MaterialItem
  idPrefix: string
  /** The element that scrolls the page, which the acts are placed in. */
  scrollerRef: RefObject<HTMLElement | null>
  selection: PageSelection | null
  onDismiss: () => void
  marked: readonly MarkedPassage[]
  suggestions: readonly string[]
  onMarkPassage: MaterialReaderProps['onMarkPassage']
  onUnmarkPassage: MaterialReaderProps['onUnmarkPassage']
  onInsertPassage: MaterialReaderProps['onInsertPassage']
  insertUnavailableReason: MaterialReaderProps['insertUnavailableReason']
}) {
  const actsRef = useRef<HTMLDivElement>(null)
  const Own = useType()?.parts.OnSourceWords
  const [place, setPlace] = useState<CSSProperties>({})
  // The mark already on these exact words, if there is one, with each keyword's remove.
  const here = selection
    ? marked.find((passage) => passage.material.start === selection.start && passage.material.end === selection.end)
    : undefined
  const words = selection ? material.body.slice(selection.start, selection.end) : ''
  const keywordCount = here?.keywords.length ?? 0

  // Placed after layout, from the words' own rectangles; placed again when the keyword
  // chips change the acts' size.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const page = document.getElementById(`${idPrefix}-body`)
    const acts = actsRef.current
    if (!selection || !scroller || !page || !acts) return
    setPlace(actsPlace(scroller, rangeAt(page, selection.start, selection.end), acts))
  }, [selection, idPrefix, scrollerRef, keywordCount])

  // Escape from inside the acts lets them go, once the keyword field has not answered it
  // itself (its Escape drops a keyword being typed first): one Escape, one thing
  // (`shared/answeredKeys.ts`).
  const hasSelection = selection !== null
  useEffect(() => {
    if (!hasSelection) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || keyAnswered(event)) return
      if (!(event.target instanceof Node) || !actsRef.current?.contains(event.target)) return
      answerKey(event)
      onDismiss()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [hasSelection, onDismiss])

  if (!selection) return null
  return (
    <div ref={actsRef} className="mr-selection-acts" style={place}>
      <KeywordField
        keywords={here?.keywords ?? []}
        suggestions={suggestions}
        subject={`“${words}”`}
        listId={`ed-threads-${idPrefix}`}
        onAdd={(keyword) => onMarkPassage(material.id, selection.start, selection.end, keyword)}
        onRemove={(keyword) => {
          if (here) onUnmarkPassage(here.id, keyword)
        }}
      />
      <InsertPassageButton
        words={words}
        reason={insertUnavailableReason}
        onInsert={() => {
          onInsertPassage(material.id, selection.start, selection.end)
          onDismiss()
        }}
      />
      {Own ? (
        <Suspense fallback={null}>
          <Own material={material} start={selection.start} end={selection.end} onDone={onDismiss} />
        </Suspense>
      ) : null}
    </div>
  )
}
