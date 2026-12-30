/**
 * THE SHOT LIST ON A PHONE, AND A SHOT (ADR 0247 P3A; the phone design's §7.2). The list is
 * grouped by section in script order, a group only for a section with shots; a row of 88:
 * the passage in quotes, the Visual, then the shot's number and its estimated Start and End,
 * the speaker, footage type and delivery where set, "Detached" where its words left the script. A
 * shot is a record, "Shot 1": its passage at the top as the way to the page, a card of its
 * choices (Speaker is `phoneSpeaker.tsx`'s), the three written fields growing, Return moving from one to the next, and
 * "Previous shot · Next shot" at the foot. Shots are added on the page (Insert ▸ Add to shot
 * list); Remove is the record's More's last row, with Undo in the notice. The desk's table is
 * untouched (`DeliverablesView.tsx`).
 *
 * Precedent: `reference/patterns/the-instruments-on-a-phone.md` and
 * `reference/patterns/a-table-or-grid-on-a-phone.md` (Numbers' form on iPhone), laid out by
 * the phone design's §7.2 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useMemo, useRef, useState } from 'react'
import { outgoingOf, shownFile, formatFrontTime, handoffSpans, shotListCsv, shotListHtml, shotListRows, spanEndSeconds, type ShotListRow } from '@katib/core'
import { NO_SHOT_COLUMNS, deliverablesVocabOverlayFor, type DeliverablesProfile } from '@katib/packs'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { downloadFile } from '@/shared/download'
import { ChoiceRow, OptionList, PhoneField } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { backTo } from '@/shared/phone/phoneWords'
import { Facts, ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useFetched } from '../useFetched'
import { type DeliverablesViewProps } from './DeliverablesView'
import { deliveredIn, exportLabelsFor } from './exportLabels'
import { DESTRUCTIVE_ROWS, EmptyLine, InstrumentScreen, menuAct, PlainHeading, REMOVE_ROW, underLines, useRemovalNotice } from './phoneInstrument'
import { useWrites } from '@/shared/projectLimit'

export interface PhoneNodeProps extends DeliverablesViewProps {
  node: { id: string; label: string }
  /** Where the list's Back goes. */
  back: TopBarBack
}

type ShotColumns = NonNullable<DeliverablesProfile['shotColumns']>

interface ShotGroup {
  sectionId: string
  sectionTitle: string
  /** The section is gone; the rows are kept (ADR 0008). */
  orphan: boolean
  entries: ShotListRow[]
}

/** One group per section that has rows, in script order; rows of a removed section last. */
function groupBySection(rows: readonly ShotListRow[], sections: readonly { id: string; title: string }[]): ShotGroup[] {
  const byId = new Map<string, ShotListRow[]>()
  for (const entry of rows) byId.set(entry.sectionId, [...(byId.get(entry.sectionId) ?? []), entry])
  const known = new Set(sections.map((section) => section.id))
  const out: ShotGroup[] = []
  for (const section of sections) {
    const entries = byId.get(section.id)
    if (entries) out.push({ sectionId: section.id, sectionTitle: section.title || 'Untitled section', orphan: false, entries })
  }
  for (const entry of rows) {
    if (known.has(entry.sectionId)) continue
    const existing = out.find((group) => group.orphan && group.sectionId === entry.sectionId)
    if (existing) existing.entries.push(entry)
    else out.push({ sectionId: entry.sectionId, sectionTitle: entry.sectionTitle, orphan: true, entries: [entry] })
  }
  return out
}

export function PhoneShotList(props: PhoneNodeProps) {
  const { document: doc, format, profile, deliverables, node, documentWord, language, project, back, ownWords, onEdit, onEditShotRow, onRemoveShotRow, onLocateSection } = props
  const { numerals } = outgoingOf(project)
  const rows = useMemo(() => shotListRows(doc, deliverables), [doc, deliverables])
  const columns: ShotColumns = deliverablesVocabOverlayFor(profile.id, language)?.shotColumns ?? profile.shotColumns ?? NO_SHOT_COLUMNS
  const labels = useMemo(() => exportLabelsFor(profile), [profile])
  const own = useMemo(() => deliveredIn(profile, { document: doc, language, project }), [profile, doc, language, project])
  const { pace } = usePreferences()
  // The same derived Start and End the desk's table and the handed-off files read (ADR 0172).
  const spans = useMemo(
    () => handoffSpans(doc, format, pace, profile.defaultGraphicHoldSeconds),
    [doc, format, pace, profile.defaultGraphicHoldSeconds],
  )
  const groups = useMemo(() => groupBySection(rows, doc.sections), [rows, doc.sections])
  const [openId, setOpenId] = useState<string | null>(null)
  const index = rows.findIndex((row) => row.id === openId)
  const notify = useRemovalNotice()

  const where = (row: ShotListRow): { start: string; end: string } | null => {
    const span = spans.shots.get(row.id)
    return span ? { start: formatFrontTime(span.start), end: formatFrontTime(spanEndSeconds(span)) } : null
  }
  const facts = (row: ShotListRow): string[] => {
    const at = where(row)
    const parts = [`${row.ordinal}`]
    if (at) parts.push(`${at.start} – ${at.end}`)
    if (row.row.speaker && columns.speaker) parts.push(row.row.speaker)
    if (row.row.footageType) parts.push(labels.footageTypeLabel(row.row.footageType))
    if (row.row.delivery) parts.push(labels.deliveryMarkLabel(row.row.delivery))
    if (row.detached) parts.push('Detached')
    return parts
  }

  if (index >= 0) {
    const row = rows[index]!
    return (
      <ShotRecord
        key="record"
        row={row}
        speaking={{ document: doc, ownWords, onEdit }}
        at={where(row)}
        listTitle={node.label}
        first={index === 0}
        last={index === rows.length - 1}
        columns={columns}
        profile={profile}
        labels={labels}
        documentWord={documentWord}
        onStep={(by) => setOpenId(rows[index + by]?.id ?? row.id)}
        onClose={() => setOpenId(null)}
        onEdit={(field, value) => onEditShotRow(row.id, field, value)}
        onRemove={() => {
          onRemoveShotRow(row.id)
          setOpenId(null)
          notify(`Removed Shot ${row.ordinal}.`)
        }}
        onLocate={() => onLocateSection(row.sectionId)}
      />
    )
  }

  return (
    <InstrumentScreen
      key="list"
      title={node.label}
      back={back}
      helpTopic="deliverable.shot-list"
      rows={[
        menuAct('download-csv', 'Download CSV', () => downloadFile(shownFile(doc, numerals, (shown) => shotListCsv(shown, own.labels, spans, own.language, own.chrome)))),
        menuAct('download-page', 'Download a readable page', () => downloadFile(shownFile(doc, numerals, (shown) => shotListHtml(shown, own.labels, spans, own.language, own.chrome)))),
      ]}
    >
      {rows.length === 0 ? (
        <EmptyLine>Nothing marked yet.</EmptyLine>
      ) : (
        groups.map((group) => (
          <section className="phone-instrument__group" key={group.sectionId}>
            <PlainHeading>{group.orphan ? `${group.sectionTitle} (removed)` : group.sectionTitle}</PlainHeading>
            <PlainList>
              {group.entries.map((row) => (
                <ListRow
                  key={row.id}
                  title={`“${row.passage}”`}
                  {...underLines(row.row.visual.trim() || undefined, <Facts facts={facts(row)} />)}
                  chevron
                  onPress={() => setOpenId(row.id)}
                />
              ))}
            </PlainList>
          </section>
        ))
      )}
    </InstrumentScreen>
  )
}

const loadSpeaker = () => import('./phoneSpeaker')

interface ShotRecordProps {
  row: ShotListRow
  /** What its Speaker's screen reads and changes. */
  speaking: Pick<DeliverablesViewProps, 'document' | 'ownWords' | 'onEdit'>
  at: { start: string; end: string } | null
  listTitle: string
  first: boolean
  last: boolean
  columns: ShotColumns
  profile: DeliverablesProfile
  labels: ReturnType<typeof exportLabelsFor>
  documentWord: string
  onStep: (by: -1 | 1) => void
  onClose: () => void
  onEdit: (field: 'visual' | 'source' | 'notes' | 'delivery' | 'footageType', value: string) => void
  onRemove: () => void
  onLocate: () => void
}

function ShotRecord({ row, speaking, at, listTitle, first, last, columns, profile, labels, documentWord, onStep, onClose, onEdit, onRemove, onLocate }: ShotRecordProps) {
  const edits = useWrites()
  const [choice, setChoice] = useState<'speaker' | 'delivery' | 'footageType' | null>(null)
  const speaker = useFetched(columns.speaker !== undefined, loadSpeaker)
  const sourceRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const notesRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const title = `Shot ${row.ordinal}`
  const deliveryMarks = profile.deliveryMarks ?? []

  if (choice === 'speaker' && speaker && columns.speaker) {
    return <speaker.PhoneSpeaker {...speaking} row={row} label={columns.speaker} shotTitle={title} onClose={() => setChoice(null)} />
  }

  if (choice === 'delivery' || choice === 'footageType') {
    const label = choice === 'delivery' ? columns.delivery : columns.footageType
    const options =
      choice === 'delivery'
        ? deliveryMarks.map((option) => ({ id: option.id, label: labels.deliveryMarkLabel(option.id) }))
        : (profile.footageTypes ?? []).map((option) => ({ id: option.id, label: labels.footageTypeLabel(option.id) }))
    return (
      <InstrumentScreen key="choice" title={label} back={{ accessibleName: backTo(title), onBack: () => setChoice(null) }} helpTopic="deliverable.shot-list" pushed>
        <OptionList
          legend={label}
          options={[{ id: '', label: '—' }, ...options]}
          value={(choice === 'delivery' ? row.row.delivery : row.row.footageType) ?? ''}
          onChoose={(id) => {
            onEdit(choice, id)
            setChoice(null)
          }}
        />
      </InstrumentScreen>
    )
  }

  return (
    <InstrumentScreen
      key="record"
      title={title}
      back={{ accessibleName: backTo(listTitle), onBack: onClose }}
      helpTopic="deliverable.shot-list"
      pushed
      rows={[edits.row(menuAct(REMOVE_ROW, 'Remove this shot', onRemove))]}
      destructive={DESTRUCTIVE_ROWS}
    >
      <ListGroup className="phone-shot__passage">
        <ListRow
          title={`“${row.passage}”`}
          titleWraps
          detail={<Facts facts={at ? [`${at.start} – ${at.end}`, row.sectionTitle] : [row.sectionTitle]} />}
          chevron
          onPress={onLocate}
        />
      </ListGroup>
      {row.detached ? <p className="phone-passage__gone">These words are no longer in the {documentWord}.</p> : null}

      <ListGroup className="phone-shot__choices">
        {columns.speaker ? <ChoiceRow label={columns.speaker} answer={row.row.speaker ?? '—'} onPress={() => setChoice('speaker')} /> : null}
        {deliveryMarks.length > 0 ? (
          <ChoiceRow
            label={columns.delivery}
            answer={row.row.delivery ? labels.deliveryMarkLabel(row.row.delivery) : '—'}
            onPress={() => setChoice('delivery')}
          />
        ) : null}
        <ChoiceRow
          label={columns.footageType}
          answer={row.row.footageType ? labels.footageTypeLabel(row.row.footageType) : '—'}
          onPress={() => setChoice('footageType')}
        />
      </ListGroup>

      <div className="phone-fields">
        <PhoneField
          label={columns.visual}
          value={row.row.visual}
          multiline
          enterKeyHint="next"
          onChange={(value) => onEdit('visual', value)}
          onReturn={() => sourceRef.current?.focus()}
        />
        <PhoneField
          label={columns.source}
          value={row.row.source}
          multiline
          enterKeyHint="next"
          inputRef={sourceRef}
          onChange={(value) => onEdit('source', value)}
          onReturn={() => notesRef.current?.focus()}
        />
        <PhoneField
          label={columns.notes}
          value={row.row.notes}
          multiline
          enterKeyHint="done"
          inputRef={notesRef}
          onChange={(value) => onEdit('notes', value)}
          onReturn={() => notesRef.current?.blur()}
        />
      </div>

      <DockedToolbar
        label={title}
        start={{ label: 'Previous shot', onPress: () => onStep(-1), disabled: first }}
        end={{ label: 'Next shot', onPress: () => onStep(1), disabled: last }}
      />
    </InstrumentScreen>
  )
}
