/**
 * KEYWORDS ON A PHONE (ADR 0247 P3F; the phone design's §7.16, mocks 66, 66b): a plain list
 * of the job's keywords, each row "N places in N documents" (`placesInDocuments`, the desk's
 * own words); no create button (keywords are put on sections and passages, never made here).
 * A keyword's own record: its field, "Rename in every document" as an act row dimmed until
 * the name changes — the merge, said before the press, when the typed name is already a
 * keyword here — a standing "PLACES" card, one row per place, a tap opening it; "Previous
 * keyword · Next keyword" at the foot. Built on `InstrumentScreen`,
 * `PhonePronunciation.tsx`'s own idiom for a project-level list-and-record; the Findings-row
 * list is `ListRow`, this studio's one row for a list of places.
 *
 * GROUNDED (the owner's rule, 2026-09-28): `onRead` (`readJobKeywords`) is a plain read, no
 * write. `onRenameEverywhere` is `renameKeywordEverywhere` (ADR 0229), the SAME
 * `changeEveryDocumentInTheJob` engine P3F already traced for Names and terms: the open
 * document goes through the ordinary edit door (Undo reaches it), every other document is
 * saved straight to the repository with its own restorable version. Nothing here opens a
 * second save or undo path, and the outcome sentence is `changedInTheJob`'s own
 * (`commandFacts.ts`), reused rather than said a second way (ADR 0046).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { type JobKeywordRow, type KeywordPlace, type TermRenamePlace } from '@katib/core'
import { Bidi } from '@katib/ui'
import type { JobWideOutcome } from '@/features/session/StudioProvider'
import { changedInTheJob, placesInDocuments } from '@/shared/commandFacts'
import { FailedLine } from '@/shared/NoticeToast'
import { PhoneField } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { materialName } from '../materials/materialName'
import { EmptyLine, InstrumentScreen } from '../deliverables/phoneInstrument'
import type { KeywordBoardViewProps } from './KeywordBoardView'

export interface PhoneKeywordsSeam {
  /** Back from the list: the project's own screen. */
  back: TopBarBack
}

export interface PhoneKeywordsProps extends KeywordBoardViewProps {
  phone: PhoneKeywordsSeam
}

export function PhoneKeywords({
  onRead,
  onRenameEverywhere,
  onOpenSection,
  onOpenPassage,
  openDocumentId,
  openDocumentKeywords,
  phone,
}: PhoneKeywordsProps) {
  const [rows, setRows] = useState<readonly JobKeywordRow[] | null>(null)
  const [openKeyword, setOpenKeyword] = useState<string | null>(null)

  const cancelled = useRef(false)
  const reread = useCallback(() => {
    cancelled.current = false
    void onRead().then(
      (found) => {
        if (!cancelled.current) setRows(found)
      },
      () => {
        if (!cancelled.current) setRows([])
      },
    )
  }, [onRead])
  const openKeywordsKey = openDocumentKeywords?.join('\n') ?? ''
  useEffect(() => {
    reread()
    return () => {
      cancelled.current = true
    }
  }, [reread, openKeywordsKey])

  const found = rows?.findIndex((row) => row.keyword === openKeyword) ?? -1
  // A rename takes the old keyword out of what the documents hold (and the open document's
  // own keywords, which re-read the job) before the new one is read in, and a record that
  // unmounted in between would lose its outcome sentence. So from the press until the
  // reading holds the new name, the record stands on its last row.
  const lastRecord = useRef<{ row: JobKeywordRow; index: number } | null>(null)
  const [renamingTo, setRenamingTo] = useState<string | null>(null)
  let record: { row: JobKeywordRow; index: number } | null = rows && found >= 0 ? { row: rows[found]!, index: found } : null
  if (record) lastRecord.current = record
  else if (renamingTo && openKeyword && lastRecord.current) {
    record = { row: { ...lastRecord.current.row, keyword: openKeyword }, index: lastRecord.current.index }
  }
  const readingHasNewName = renamingTo !== null && openKeyword === renamingTo && found >= 0
  useEffect(() => {
    if (readingHasNewName) setRenamingTo(null)
  }, [readingHasNewName])

  if (rows && record) {
    const { row, index } = record
    return (
      <KeywordRecord
        key="record"
        row={row}
        allKeywords={rows}
        first={index === 0}
        last={index === rows.length - 1}
        onStep={(by) => setOpenKeyword(rows[index + by]?.keyword ?? row.keyword)}
        onClose={() => setOpenKeyword(null)}
        onRenameEverywhere={onRenameEverywhere}
        onRenaming={setRenamingTo}
        onRenamed={(to) => {
          setOpenKeyword(to)
          reread()
        }}
        onOpenSection={onOpenSection}
        onOpenPassage={onOpenPassage}
        openDocumentId={openDocumentId}
      />
    )
  }

  return (
    <InstrumentScreen title="Keywords" back={phone.back} helpTopic="keywords">
      {rows === null ? null : rows.length === 0 ? (
        <EmptyLine>
          Nothing marked yet. Put a keyword on a section from the Inspector's Keywords card, or
          on words in a source with "+ keyword", which appears when you select them, and every
          one you use turns up here.
        </EmptyLine>
      ) : (
        <PlainList>
          {rows.map((row) => (
            <ListRow
              key={row.keyword}
              title={row.keyword}
              detail={placesInDocuments(row.places.length, row.documentCount)}
              chevron
              onPress={() => setOpenKeyword(row.keyword)}
            />
          ))}
        </PlainList>
      )}
    </InstrumentScreen>
  )
}

interface KeywordRecordProps {
  row: JobKeywordRow
  allKeywords: readonly JobKeywordRow[]
  first: boolean
  last: boolean
  onStep: (by: -1 | 1) => void
  onClose: () => void
  onRenameEverywhere?: (from: string, to: string) => Promise<JobWideOutcome>
  /** A rename began (the new name) or failed (null). */
  onRenaming: (to: string | null) => void
  onRenamed: (to: string) => void
  onOpenSection?: (documentId: string, sectionId: string) => void
  onOpenPassage?: (documentId: string, materialId: string, words?: { start: number; end: number }) => void
  openDocumentId?: string
}

function KeywordRecord({
  row,
  allKeywords,
  first,
  last,
  onStep,
  onClose,
  onRenameEverywhere,
  onRenaming,
  onRenamed,
  onOpenSection,
  onOpenPassage,
  openDocumentId,
}: KeywordRecordProps) {
  const [draft, setDraft] = useState(row.keyword)
  const [running, setRunning] = useState(false)
  const [outcome, setOutcome] = useState<{ changed: readonly TermRenamePlace[]; failure: string | null } | null>(null)

  const now = draft.trim()
  const canRename = now.length > 0 && now !== row.keyword
  const merging = canRename && allKeywords.some((other) => other.keyword === now)

  const rename = () => {
    if (!onRenameEverywhere) return
    setRunning(true)
    setOutcome(null)
    onRenaming(now)
    void onRenameEverywhere(row.keyword, now).then(
      ({ changed, failure }) => {
        setOutcome({ changed, failure })
        setRunning(false)
        // A run that could not read the job changed nothing: the keyword keeps its name.
        if (failure !== null && changed.length === 0) onRenaming(null)
        else onRenamed(now)
      },
      () => {
        onRenaming(null)
        setRunning(false)
      },
    )
  }

  return (
    <InstrumentScreen
      key="record"
      title={row.keyword}
      back={{ accessibleName: backTo('Keywords'), onBack: onClose }}
      helpTopic="keywords"
      pushed
    >
      <div className="phone-fields">
        <PhoneField label="Keyword" value={draft} onChange={setDraft} />
      </div>

      <ListRow title="Rename in every document" tone="act" disabled={!canRename || running} writes onPress={rename} />

      {merging ? <p className="w-note phone-keywords__merge">"<Bidi>{now}</Bidi>" is already a keyword here, so the two become one.</p> : null}

      {/* What could not be done, under the act it was run from (ADR 0237 C-4), above what did change. */}
      <FailedLine why={outcome?.failure} className="phone-failed" />
      {outcome && (outcome.failure === null || outcome.changed.length > 0) ? (
        <p role="status" className="w-note phone-keywords__result">
          {changedInTheJob(outcome.changed, openDocumentId)}
        </p>
      ) : null}

      <ListGroup heading="Places">
        {row.places.map((place) => (
          <ListRow
            key={placeKey(place)}
            title={placeMessage(place)}
            detail={place.kind === 'section' ? 'Section' : 'Passage'}
            chevron
            onPress={() => {
              if (place.kind === 'section' && place.sectionId) onOpenSection?.(place.documentId, place.sectionId)
              else if (place.materialId) onOpenPassage?.(place.documentId, place.materialId, place.at)
            }}
          />
        ))}
      </ListGroup>

      <DockedToolbar
        label={row.keyword}
        start={{ label: 'Previous keyword', onPress: () => onStep(-1), disabled: first }}
        end={{ label: 'Next keyword', onPress: () => onStep(1), disabled: last }}
      />
    </InstrumentScreen>
  )
}

/** One place's own key. A section carries one keyword once, a passage likewise. */
function placeKey(place: KeywordPlace): string {
  return `${place.documentId}:${place.sectionId ?? place.passageId ?? ''}`
}

/** What a row shows: the document, then where in it — the desk's own words
 *  (`KeywordBoardView.tsx`), reused rather than said a second way (ADR 0046). */
function placeMessage(place: KeywordPlace): string {
  const document = place.documentTitle.trim() || 'Untitled'
  if (place.kind === 'section') {
    return `${document} · ${place.sectionTitle?.trim() || 'Untitled section'}`
  }
  return `${document} · ${materialName({ title: place.materialTitle ?? '' })} · "${place.quote ?? ''}"`
}
