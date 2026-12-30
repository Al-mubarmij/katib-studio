/**
 * THE INSPECTOR'S SOURCES (ADR 0020; ADR 0257 VD-15): what the selected words rest on, the section's
 * words that need a source, and each passage linked to one. A phone's is `phone/propertiesSheet.tsx`.
 *
 * Fetched when a section first has a link or a mark; until then `InspectorTab.tsx` draws the empty
 * card (ADR 0129).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { removeSourceNeed, setSourceNeedReason, sourceNeedsOf, type MaterialPassageLink, type Section, type SourceNeed } from '@katib/core'
import { materialName } from '@katib/core/materialName'
import { Bidi, fieldDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useWrites } from '@/shared/projectLimit'
import { BoundedList } from './BoundedList'
import type { CanvasBodySelection } from './canvas/useProseCanvas'
import { shortCommentText, useRevealFloor } from './InspectorTab'
import { startPulse } from './pulse'
import { NEEDS_A_SOURCE, needSays, useRestsOn } from './sourceNeeds'
import { useExactQuotes } from './useExactQuotes'
import { useFetched } from './useFetched'

const loadPlaySource = () => import('./materials/PlaySource')

/** The reason, typed here and kept on Return or on leaving the field, as a take's is; Escape puts
 *  back what was. */
function ReasonField({ need, focus }: { need: SourceNeed; focus: boolean }) {
  const { applyDocumentOperation } = useStudio()
  const edits = useWrites()
  const kept = need.reason ?? ''
  const [typed, setTyped] = useState(kept)
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (focus) field.current?.focus()
  }, [focus])
  return (
    <label className="ed-takes-why">
      <span className="w-label">Reason</span>
      <input
        ref={field}
        type="text"
        className="ed-takes-field"
        value={typed}
        {...fieldDir(typed)}
        {...edits.type((event) => setTyped(event.target.value))}
        onBlur={() => typed.trim() !== kept && applyDocumentOperation((doc) => setSourceNeedReason(doc, need.id, typed))}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === 'Escape') setTyped(kept)
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
      />
    </label>
  )
}

/** The Inspector's part of Sources: what the selected words rest on, then the section's marks. */
function SectionNeeds({
  section,
  selection,
  onGo,
  onLink,
  reveal,
  onRevealed,
  children,
}: {
  section: Section
  selection: CanvasBodySelection | null
  onGo?: (words: CanvasBodySelection) => void
  onLink?: (words: CanvasBodySelection) => void
  /** Light this mark's row, and take the caret to its reason where that was asked for. */
  reveal: { id: string; token: number; focus?: boolean } | null
  onRevealed?: () => void
  /** The section's linked passages, under them. */
  children: ReactNode
}) {
  const { applyDocumentOperation } = useStudio()
  const edits = useWrites()
  const rests = useRestsOn(section, selection)
  const list = useRef<HTMLDivElement>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const needs = sourceNeedsOf(section)
  useEffect(() => {
    const row = reveal && [...(list.current?.children ?? [])].find((each) => (each as HTMLElement).dataset.sourceNeedId === reveal.id)
    if (!row) return
    row.scrollIntoView({ block: 'nearest' })
    if (reveal.focus) setFocused(reveal.id)
    else startPulse(row as HTMLElement)
    onRevealed?.()
  }, [reveal, onRevealed])

  // The row goes, and the keyboard goes to the card's heading, as after the last Unlink.
  const remove = (id: string) => {
    applyDocumentOperation((doc) => removeSourceNeed(doc, id))
    list.current?.closest('section')?.querySelector('h3')?.focus()
  }
  return (
    <div ref={list} className="ed-sources-list">
      {rests ? <p className="w-value ed-insp-empty">{rests}</p> : null}
      {needs.map((need) => {
        const words = { sectionId: section.id, start: need.start, end: need.end, quote: need.quote }
        return (
          <article key={need.id} className="ed-comment" data-source-need-id={need.id}>
            <p>
              {NEEDS_A_SOURCE} · {needSays({ ...need, reason: undefined })}
            </p>
            <Bidi className="w-prose ed-comment-quote" text={need.quote}>
              “{need.quote}”
            </Bidi>
            <ReasonField key={need.reason} need={need} focus={focused === need.id} />
            <div className="ed-comment-actions">
              <button type="button" aria-label={`Go to passage “${need.quote}”`} onClick={() => onGo?.(words)}>
                Go to passage
              </button>
              <button type="button" aria-label={`Link source passage for “${need.quote}”`} {...edits.press(() => onLink?.(words))}>
                Link source passage
              </button>
              <button type="button" aria-label={`Remove the mark on “${need.quote}”`} {...edits.press(() => remove(need.id))}>
                Remove
              </button>
            </div>
          </article>
        )
      })}
      {children}
    </div>
  )
}

export interface SourcesGroupProps {
  section: Section | null
  selection: CanvasBodySelection | null
  onJump?: (link: MaterialPassageLink) => void
  onJumpSource?: (link: MaterialPassageLink) => void
  onGoToWords?: (words: CanvasBodySelection) => void
  onLinkWords?: (words: CanvasBodySelection) => void
  onRepin?: (linkId: string, sectionId: string, start: number, end: number) => void
  /** Light this source link's row — the clicked mark's way in (ADR 0054). */
  reveal?: { id: string; token: number; focus?: boolean } | null
  onRevealed?: () => void
}

export function SourcesGroup({
  section,
  selection,
  onJump,
  onJumpSource,
  onGoToWords,
  onLinkWords,
  onRepin,
  reveal = null,
  onRevealed,
}: SourcesGroupProps) {
  const edits = useWrites()
  const { activeDocument, unlinkMaterialPassage } = useStudio()
  const links = (activeDocument?.passageLinks ?? []).filter((link) => link.manuscript.sectionId === section?.id)
  const quotes = useExactQuotes(links.length > 0)
  const player = useFetched(
    links.some(({ material }) => activeDocument?.materials?.find(({ id }) => id === material.materialId)?.file),
    loadPlaySource,
  )
  const marked = section !== null && sourceNeedsOf(section).length > 0
  const groupRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const pendingRemovalFocusRef = useRef<string | null | undefined>(undefined)
  /** The same latched bound the Comments card keeps, for the same reason (ADR 0140). */
  const revealFloor = useRevealFloor(
    section?.id,
    reveal ? links.findIndex((link) => link.id === reveal.id) : -1,
  )
  useEffect(() => {
    const target = pendingRemovalFocusRef.current
    if (target === undefined) return
    pendingRemovalFocusRef.current = undefined
    // As in Comments: a neighbour past the bound is not rendered, and the heading is the
    // honest fallback rather than stranding the keyboard on `<body>` (ADR 0140).
    const next =
      target === null
        ? null
        : ([...(groupRef.current?.querySelectorAll<HTMLElement>('[data-passage-link-id]') ?? [])]
            .find((item) => item.dataset.passageLinkId === target)
            ?.querySelector<HTMLButtonElement>('button') ?? null)
    if (next) next.focus()
    else headingRef.current?.focus()
  }, [links])
  // The row lights when its solid underline is clicked — the same scroll-then-pulse
  // the Comments card above takes, in the same one voice (ADR 0054 §5). No focus move.
  useEffect(() => {
    if (!reveal) return
    const row = [...(groupRef.current?.querySelectorAll<HTMLElement>('[data-passage-link-id]') ?? [])]
      .find((item) => item.dataset.passageLinkId === reveal.id)
    if (!row) return
    row.scrollIntoView({ block: 'nearest' })
    startPulse(row)
    onRevealed?.()
  }, [reveal, links, onRevealed])
  if (!section) return null
  return (
    <section ref={groupRef} className="ed-insp-card" aria-label="Sources">
      <h3 ref={headingRef} tabIndex={-1} className="w-card-title ed-insp-card-title">Sources</h3>
      {links.length === 0 && !marked ? <p className="w-empty ed-insp-empty">No source passages in this Section.</p> : null}
      <SectionNeeds section={section} selection={selection} onGo={onGoToWords} onLink={onLinkWords} reveal={reveal} onRevealed={onRevealed}>
        <BoundedList
          as="div"
          className="ed-sources-list"
          what="source passages"
          items={links}
          showAtLeast={revealFloor}
          render={(link: MaterialPassageLink, index) => {
          const material = activeDocument?.materials?.find((item) => item.id === link.material.materialId)
          const materialLabel = material ? materialName(material) : 'Untitled material'
          const subject = `source “${shortCommentText(link.material.quote)}” in ${materialLabel} and manuscript “${shortCommentText(link.manuscript.quote)}”, link ${index + 1}`
          return (
            <article key={link.id} className="ed-comment" data-passage-link-id={link.id}>
              {/* The Material's own NAME, made the click-through to its definition (ADR
                  0079, IDE-001/002 — the reverse of `MaterialReader`'s existing jump FROM
                  a Material TO its every use): it sat here as inert text beside a working
                  "Go to source" button that already opens the same reader, so this reuses
                  that exact route rather than adding a second one. */}
              {/* A link whose material was removed keeps its detached source end (ADR 0244
                  §6): its quote stays below, and there is no source left to go to, so the
                  name is not a way there and "Go to source" is not offered. */}
              <p>
                {material ? (
                  <button type="button" className="ed-link ed-insp-source-title" onClick={() => onJumpSource?.(link)}>
                    <Bidi>{materialName(material)}</Bidi>
                  </button>
                ) : (
                  <span className="ed-insp-source-title">Untitled material</span>
                )}{' '}
                · {link.material.state === 'attached' ? 'Source attached' : 'Source detached'} · {link.manuscript.state === 'attached' ? 'Manuscript attached' : 'Manuscript detached'}
              </p>
              <Bidi className="w-prose ed-comment-quote">Source: “<Bidi>{link.material.quote}</Bidi>”</Bidi>
              <Bidi className="w-prose ed-comment-quote">Manuscript: “<Bidi text={link.manuscript.quote}>{quotes ? <quotes.LinkWords link={link} /> : link.manuscript.quote}</Bidi>”</Bidi>
              <div className="ed-comment-actions">
                <button type="button" aria-label={`Go to ${subject}`} onClick={() => onJump?.(link)}>Go to passage</button>
                {material ? (
                  <button type="button" aria-label={`Go to source for ${subject}`} onClick={() => onJumpSource?.(link)}>Go to source</button>
                ) : null}
                {material?.file && player ? (
                  <player.PlaySource link={link} material={material} onGo={() => onJumpSource?.(link)}>
                    {(label, play) => (
                      <button type="button" aria-label={`${label}, ${subject}`} onClick={play}>
                        {label}
                      </button>
                    )}
                  </player.PlaySource>
                ) : null}
                {link.manuscript.state === 'detached' ? (
                  <button
                    type="button"
                    aria-label={`Reattach manuscript for ${subject}`}
                    {...edits.press(() => selection && onRepin?.(link.id, section.id, selection.start, selection.end), !selection || selection.sectionId !== section.id)}
                  >Reattach manuscript</button>
                ) : null}
                <button type="button" aria-label={`Unlink ${subject}`} {...edits.press(() => {
                  pendingRemovalFocusRef.current = links[index + 1]?.id ?? links[index - 1]?.id ?? null
                  unlinkMaterialPassage(link.id)
                })}>Unlink</button>
              </div>
              {quotes && <quotes.LinkQuote link={link} subject={subject} />}
            </article>
          )
        }}
        />
      </SectionNeeds>
    </section>
  )
}
