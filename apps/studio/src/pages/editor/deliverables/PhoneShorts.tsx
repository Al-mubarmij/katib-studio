/**
 * SHORTS TO CUT ON A PHONE, AND A SHORT (ADR 0247 P3A; the phone design's §7.8). One screen
 * for what the desk called "Shorts to cut" and "Shorts export": rows of 88, the Short's own
 * title (or its section's), its opening line, how long it runs and where it appears. A Short
 * is titled with its section's title: the desk's Short frame in its card, the section's words
 * as a row that goes to the page, the four fields with their help only while focused, and
 * "Previous Short · Next Short" at the foot. "Remove mark" is the record's More's last row,
 * with Undo in the notice: a Short is a mark on a section, and unmarking it is the desk's own
 * "Remove Short mark". The desk's list is untouched (`DeliverablesView.tsx`).
 *
 * Precedent: `reference/patterns/the-instruments-on-a-phone.md` (YouTube Studio's phone edit
 * screen; Numbers' form) and `reference/patterns/a-table-or-grid-on-a-phone.md`, laid out by
 * the phone design's §7.8 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useMemo, useState } from 'react'
import { outgoingOf, shownFile, setShortPlanField, shortDuration, shortPosition, shortRows, shortsCsv, type ShortRow } from '@katib/core'
import { type DeliverablesProfile } from '@katib/packs'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useStudio } from '@/features/session/StudioProvider'
import { downloadFile } from '@/shared/download'
import { PhoneField } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { SHORT_FIELDS, type ShortFieldSpec } from './DeliverablesView'
import { deliveredIn } from './exportLabels'
import { DESTRUCTIVE_ROWS, EmptyLine, FrameCard, InstrumentScreen, REMOVE_ROW, menuAct, underLines, useRemovalNotice } from './phoneInstrument'
import type { PhoneNodeProps } from './PhoneShotList'
import { ShortFrame } from './ShortFrame'
import { useWrites } from '@/shared/projectLimit'

export function PhoneShorts({ document: doc, language, project, format, profile, deliverables, node, back, onEdit, onLocateSection }: PhoneNodeProps) {
  const { pace } = usePreferences()
  const { toggleReel } = useStudio()
  const rows = useMemo(() => shortRows(doc, deliverables), [doc, deliverables])
  const own = useMemo(() => deliveredIn(profile, { document: doc, language, project }), [profile, doc, language, project])
  const [openId, setOpenId] = useState<string | null>(null)
  const index = rows.findIndex((row) => row.sectionId === openId)
  const notify = useRemovalNotice()
  // The same clock the desk's list and the CSV read (ADR 0030, ADR 0093): estimates, never
  // a measurement of a recording that does not exist.
  const duration = (row: ShortRow) => shortDuration(doc, row.sectionId, format, pace)
  const position = (row: ShortRow) => shortPosition(doc, row.sectionId, format, pace)

  if (index >= 0) {
    const row = rows[index]!
    return (
      <ShortRecord
        key="record"
        row={row}
        duration={duration(row)}
        listTitle={node.label}
        frame={profile.shortFrame}
        first={index === 0}
        last={index === rows.length - 1}
        onStep={(by) => setOpenId(rows[index + by]?.sectionId ?? row.sectionId)}
        onClose={() => setOpenId(null)}
        onEdit={(field, value) =>
          onEdit((current) => setShortPlanField(current, row.sectionId, field, value), `deliverables:short:${row.sectionId}:${field}`)
        }
        onRemove={() => {
          toggleReel(row.sectionId)
          setOpenId(null)
          notify('Removed the Short mark.')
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
      helpTopic="shorts"
      rows={[menuAct('download-csv', 'Download CSV', () => downloadFile(shownFile(doc, outgoingOf(project).numerals, (shown) => shortsCsv(shown, own.labels, format, pace, own.language, own.chrome))))]}
    >
      {rows.length === 0 ? (
        <EmptyLine>Nothing marked yet.</EmptyLine>
      ) : (
        <PlainList>
          {rows.map((row) => (
            <ListRow
              key={row.sectionId}
              title={row.plan.title.trim() || row.sectionTitle}
              {...underLines(row.plan.hook.trim() || undefined, `${duration(row)} · Appears at ${position(row)}`)}
              chevron
              onPress={() => setOpenId(row.sectionId)}
            />
          ))}
        </PlainList>
      )}
    </InstrumentScreen>
  )
}

interface ShortRecordProps {
  row: ShortRow
  duration: string
  listTitle: string
  frame: DeliverablesProfile['shortFrame']
  first: boolean
  last: boolean
  onStep: (by: -1 | 1) => void
  onClose: () => void
  onEdit: (field: ShortFieldSpec['field'], value: string) => void
  onRemove: () => void
  onLocate: () => void
}

function ShortRecord({ row, duration, listTitle, frame, first, last, onStep, onClose, onEdit, onRemove, onLocate }: ShortRecordProps) {
  const edits = useWrites()
  return (
    <InstrumentScreen
      key="record"
      title={row.sectionTitle}
      back={{ accessibleName: backTo(listTitle), onBack: onClose }}
      helpTopic="shorts"
      pushed
      rows={[edits.row(menuAct(REMOVE_ROW, 'Remove mark', onRemove))]}
      destructive={DESTRUCTIVE_ROWS}
    >
      {frame ? (
        <FrameCard>
          <ShortFrame frame={frame} title={row.plan.title} coverLine={row.plan.coverLine} caption={row.plan.caption} duration={duration} />
        </FrameCard>
      ) : null}
      <ListGroup className="phone-short__words">
        <ListRow title={row.text || 'Nothing written in this section yet.'} titleWraps chevron onPress={onLocate} />
      </ListGroup>
      <div className="phone-fields">
        {SHORT_FIELDS.map((entry) => (
          <PhoneField
            key={entry.field}
            label={entry.label}
            help={entry.help}
            multiline
            value={row.plan[entry.field]}
            onChange={(value) => onEdit(entry.field, value)}
          />
        ))}
      </div>
      <DockedToolbar
        label={row.sectionTitle}
        start={{ label: 'Previous Short', onPress: () => onStep(-1), disabled: first }}
        end={{ label: 'Next Short', onPress: () => onStep(1), disabled: last }}
      />
    </InstrumentScreen>
  )
}
