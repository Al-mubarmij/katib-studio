import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { type JobKeywordRow, type KeywordPlace, type TermRenamePlace } from '@katib/core'
import type { JobWideOutcome } from '@/features/session/StudioProvider'
import { Bidi, fieldDir, sideOf } from '@katib/ui'
import { factsLine } from '@/shared/FactsDot'
import { HelpLink } from '@/shared/helpLink'
import { FailedLine } from '@/shared/NoticeToast'
import { changedInTheJob, placesInDocuments } from '@/shared/commandFacts'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { materialName } from '../materials/materialName'
import type { PhoneKeywordsSeam } from './PhoneKeywords'

const PhoneKeywords = lazy(() => import('./PhoneKeywords').then((m) => ({ default: m.PhoneKeywords })))

/**
 * THE KEYWORDS BOARD (ADR 0229) — every keyword in the job, and under each one every
 * place that carries it, in every document.
 *
 * A copywriter reads four to six interviews and only then goes back over all of them at
 * once, marking the phrases that keep recurring
 * (`research/copywriting-discovery-the-copywriters-day.md` F8b). ADR 0228 gave a passage
 * of a source its keyword and gave that source its own reading. What was still missing
 * is the pass over the whole set: the same keyword in four transcripts is one keyword,
 * and two keywords that mean one thing have to become one.
 *
 * THE MERGE IS THE RENAME WHOSE NEW NAME IS ALREADY A KEYWORD HERE. There is no second
 * control, no picker and no drag. Dovetail records the act as a command in its own words
 * — "merge related tags together" — so nothing about the real form asks for a drag; and
 * the studio has no shared drag-and-drop implementation to reuse (the two that ship,
 * `Binder.tsx` and `ProjectTree.tsx`, each reorder rows inside one list and share
 * nothing), so a third one written here would be the second-copy defect ADR 0046 exists
 * for. The board says, before the press, that the two are about to become one.
 *
 * THE STUDIO COUNTS, THE WRITER GROUPS. Dovetail's AI clustering and Enterpret's
 * weighted frequency are both recorded in the same finding and both refused (ADR 0004):
 * nothing here suggests a grouping, weights a keyword or colours one.
 *
 * REMOVAL IS NOT HERE, and that is a stated limit rather than an oversight: a keyword
 * comes off one place at a time, from the Inspector's chip or the source reader's
 * "Remove keyword". A "remove everywhere" would delete the writer's marks in documents
 * they are not looking at, which is the one thing a job-wide act must not do quietly.
 *
 * Precedent: research/copywriting-discovery-tools-of-the-trade.md F25 — Dovetail's tags
 * board in its own documented words (highlight, pick or create a tag, then a separate
 * board that groups and merges), which is the form this page transcribes minus the two
 * layers ADR 0004 refuses. The GROUP's own shape is the studio's own reading of the same
 * records one level down: the source reader's "N keywords in this source" list
 * (`MaterialReader.tsx`, ADR 0228), keyword as a heading with its places under it. The
 * ROW is the jumpable Findings row this studio already ships for a list of places
 * (`FindingsPanel.tsx`, research/bottom-panels-across-studios.md), the same one Names
 * and terms uses to report where a rename landed.
 */
export interface KeywordBoardViewProps {
  /**
   * Read the job's keywords and their places. It is asked on open and again after each
   * rename, because the whole job is what this page is about and the studio holds
   * summaries rather than every body (the posture `findJobObservations` takes).
   */
  onRead: () => Promise<JobKeywordRow[]>
  /**
   * Change one keyword to another in every document of the job (ADR 0229), answering
   * with one row per document that changed and, when part or all of it could not be done,
   * the sentence the group says under its name (ADR 0237 C-4). Absent — a bare mount with no
   * shell behind it — no group offers the act, the rule every other action in this studio
   * follows.
   */
  onRenameEverywhere?: (from: string, to: string) => Promise<JobWideOutcome>
  /** Go to one section, opening its document first when it is not the open one. */
  onOpenSection?: (documentId: string, sectionId: string) => void
  /** Go to one source's page, at the words the keyword is on. */
  onOpenPassage?: (documentId: string, materialId: string, words?: { start: number; end: number }) => void
  /** The document the writer has open, which is the one Undo can still reach. */
  openDocumentId?: string
  /**
   * The open document's own keywords, as they stand. The open document is the one part
   * of the job that changes UNDER this page — a keyword put on a section, taken off a
   * passage, or a rename taken back with ⌘Z — and the 2026-09-11 walk found the board
   * holding its old reading after an undo until the writer left and came back (the tree
   * row is current while the board shows, so pressing it again does nothing). When this
   * list changes the board re-reads; the other documents cannot change while it shows.
   */
  openDocumentKeywords?: readonly string[]
  /** The phone's own screen (ADR 0247 P3F), the Brief's own seam. */
  phone?: PhoneKeywordsSeam
}

/** What one press changed, held only until the writer leaves this page. */
interface RenameOutcome {
  /** The keyword the places now carry, so the report sits under the group that has them. */
  keyword: string
  changed: readonly TermRenamePlace[]
  /** What could not be done, said first under the group; null when it all went through. */
  failure: string | null
}

export function KeywordBoardView(props: KeywordBoardViewProps) {
  const compact = useCompactShell()
  if (compact && props.phone) {
    return (
      <Suspense fallback={null}>
        <PhoneKeywords {...props} phone={props.phone} />
      </Suspense>
    )
  }
  return <DeskKeywordBoardView {...props} />
}

function DeskKeywordBoardView({
  onRead,
  onRenameEverywhere,
  onOpenSection,
  onOpenPassage,
  openDocumentId,
  openDocumentKeywords,
}: KeywordBoardViewProps) {
  const edits = useWrites()
  const [rows, setRows] = useState<readonly JobKeywordRow[] | null>(null)
  const [drafts, setDrafts] = useState<Readonly<Record<string, string>>>({})
  const [running, setRunning] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<RenameOutcome | null>(null)

  /**
   * The reading is asked for on open and again after each act, because the act changes
   * the very thing this page shows. A read that answers after the page is gone writes
   * nothing: `cancelled` is the mount's own guard, and the effect returns it so leaving
   * the view cancels the read in flight.
   */
  const cancelled = useRef(false)
  const reread = useCallback(() => {
    cancelled.current = false
    void onRead().then(
      (found) => {
        if (!cancelled.current) setRows(found)
      },
      // A job that will not load says "nothing marked yet" rather than a spinner that
      // never ends: the same posture the job findings take, a reason to say less.
      () => {
        if (!cancelled.current) setRows([])
      },
    )
  }, [onRead])
  // One string, so a list rebuilt with the same words is the same key and not a re-read.
  const openKeywordsKey = openDocumentKeywords?.join('\n') ?? ''
  useEffect(() => {
    reread()
    return () => {
      cancelled.current = true
    }
  }, [reread, openKeywordsKey])

  const rename = (from: string, to: string) => {
    if (!onRenameEverywhere) return
    setRunning(from)
    setOutcome(null)
    void onRenameEverywhere(from, to).then(
      ({ changed, failure }) => {
        // A run that could not read the job changed nothing: the group keeps its name and
        // what was typed, and says why under it.
        const nothingDone = failure !== null && changed.length === 0
        if (!nothingDone)
          setDrafts((current) => {
            const next = { ...current }
            delete next[from]
            return next
          })
        setOutcome({ keyword: nothingDone ? from : to, changed, failure })
        setRunning(null)
        reread()
      },
      () => setRunning(null),
    )
  }

  return (
    <div className="kb-view">
      <header className="kb-head">
        <h1 className="w-page-title kb-head__title">Keywords</h1>
        <p className="w-meta kb-head__meta">
          <HelpLink topic="keywords" />
        </p>
      </header>

      {/* Nothing at all until the job has answered: the board is a reading of documents
          that are in the store rather than in memory, and an empty list drawn while it
          loads would read as "you have marked nothing". */}
      {rows === null ? null : rows.length === 0 ? (
        <p className="w-empty kb-empty">
          Nothing marked yet. Put a keyword on a section from the Inspector’s Keywords card, or on
          words in a source with “+ keyword”, which appears when you select them, and every one you
          use turns up here.
        </p>
      ) : (
        <ul className="kb-list">
          {rows.map((row) => {
            // The row's own draft, seeded from the keyword and nothing else. The name is
            // DERIVED from the documents every time the board reads them, so there is no
            // "what did it used to be" problem to solve here: whatever the group is
            // called is what the documents say it is called right now (Names and terms
            // needs `spelledInDocuments` because its list is stored beside the prose).
            const draft = drafts[row.keyword] ?? row.keyword
            const now = draft.trim()
            const canRename = now.length > 0 && now !== row.keyword
            // The merge, said before the press: the new name is already a keyword here.
            const merging = canRename && rows.some((other) => other.keyword === now)
            const shown = outcome?.keyword === row.keyword ? outcome : null
            return (
              <li className="kb-group" key={row.keyword}>
                <div className="kb-group__head">
                  {/* `dir="auto"`, never a language select: the letters say which way the
                      word runs, and a bilingual writer marks in both. */}
                  <input
                    className="ed-input ed-input--well kb-input"
                    {...fieldDir(draft)}
                    value={draft}
                    aria-label={`Keyword: ${row.keyword}`}
                    {...edits.type((event) =>
                      setDrafts((current) => ({ ...current, [row.keyword]: event.target.value })))}
                  />
                  {onRenameEverywhere ? (
                    /* The accessible name carries the word this press acts on, reading
                       the visible label first so the studio can be driven by voice
                       (WCAG 2.5.3) — the shape Names and terms' own row already uses. */
                    <button
                      type="button"
                      className="ed-control kb-btn"
                      aria-label={`Rename in every document: ${now || row.keyword}`}
                      {...edits.press(() => rename(row.keyword, now), !canRename || running === row.keyword)}
                    >
                      Rename in every document
                    </button>
                  ) : null}
                </div>

                {merging ? (
                  <p className="w-note kb-merge">
                    “<Bidi>{now}</Bidi>” is already a keyword here, so the two become one.
                  </p>
                ) : null}

                <p className="w-meta kb-count">
                  {placesInDocuments(row.places.length, row.documentCount)}
                </p>

                {/* What could not be done, beside the group it was run from (ADR 0237 C-4;
                    `notices-that-pass.md` step 6), above what did change. */}
                <FailedLine why={shown?.failure} className="kb-result" />
                {shown && (shown.failure === null || shown.changed.length > 0) ? (
                  <div className="kb-result" role="status">
                    <p className="w-note">{changedInTheJob(shown.changed, openDocumentId)}</p>
                  </div>
                ) : null}

                {/* One row per place, each one going to it — the Findings row, which is
                    this studio's form for a list of places. The group's rows ARE the
                    list of what changed, so a rename adds no second list under them. */}
                <ul className="ed-findings-list ed-findings-list--places kb-places">
                  {row.places.map((place) => (
                    <li key={placeKey(place)}>
                      <button
                        type="button"
                        className="ed-findings-row"
                        aria-label={placeName(place)}
                        onClick={() => {
                          if (place.kind === 'section' && place.sectionId) {
                            onOpenSection?.(place.documentId, place.sectionId)
                          } else if (place.materialId) {
                            onOpenPassage?.(place.documentId, place.materialId, place.at)
                          }
                        }}
                      >
                        <span className="w-stamp w-stamp--accent ed-findings-kind">
                          {place.kind === 'section' ? 'Section' : 'Passage'}
                        </span>
                        <span className="w-value ed-findings-msg" dir={sideOf(placeMessage(place).split(' · '))}>{factsLine(placeMessage(place))}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/** One place's own key. A section carries one keyword once, a passage likewise. */
function placeKey(place: KeywordPlace): string {
  return `${place.documentId}:${place.sectionId ?? place.passageId ?? ''}`
}

/**
 * What a row SHOWS: where the place is, widest first. ` · ` is the studio's own in-row
 * separator for exactly this (`CutsTab`'s "where it came from · when it was cut",
 * `CraftTab`'s document-and-section line); the menu-path ` > ` of ADR 0108 is the
 * studio's own chrome speaking about itself and does not belong on the writer's
 * documents.
 */
function placeMessage(place: KeywordPlace): string {
  const document = place.documentTitle.trim() || 'Untitled'
  if (place.kind === 'section') {
    return `${document} · ${place.sectionTitle?.trim() || 'Untitled section'}`
  }
  return `${document} · ${materialName({ title: place.materialTitle ?? '' })} · “${place.quote ?? ''}”`
}

/**
 * What a row is CALLED. The visible words are all in it, with the verb in front, because
 * the stamp and the message read as two separate strings to a screen reader and neither
 * of them says what pressing does.
 */
function placeName(place: KeywordPlace): string {
  return `Go to this ${place.kind}: ${placeMessage(place)}`
}
