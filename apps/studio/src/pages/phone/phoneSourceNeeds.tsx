/**
 * WHAT EACH LINE RESTS ON, ON A PHONE (ADR 0257 VD-15; ADR 0247): in Properties' Sources, what the
 * selected words rest on and a row for each of the section's words that need a source; and that row's
 * page, with the reason and the mark's acts. The desk's part, and what the two share, is
 * `pages/editor/sourceNeeds.tsx`; a material's kind is on its Sources sheet (`PhoneMaterials.tsx`).
 *
 * Precedent: `reference/patterns/a-claim-that-needs-its-source.md`, in the rows of
 * `reference/patterns/controls-on-a-phone.md`.
 */
import { useEffect, useRef, useState } from 'react'
import { sourceNeedsOf, type Section, type SourceNeed } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLimit } from '@/features/sharing/roleLimits'
import type { CanvasBodySelection } from '@/pages/editor/canvas/useProseCanvas'
import { NEEDS_A_SOURCE, needSays, removeSourceNeed, setSourceNeedReason, useRestsOn } from '@/pages/editor/sourceNeeds'
import { PhoneField } from '@/shared/phone/controls'
import { Facts, ListGroup, ListRow } from '@/shared/phone/rows'

const day = (need: SourceNeed) => needSays({ ...need, reason: undefined })

/** The first rows of Sources: what the selected words rest on, then the section's marks. */
export function NeedRows({ section, selection, onOpen }: { section: Section; selection: CanvasBodySelection | null; onOpen: (needId: string) => void }) {
  const rests = useRestsOn(section, selection)
  return (
    <>
      {rests ? <ListRow title={rests} titleWraps /> : null}
      {sourceNeedsOf(section).map((need) => (
        <ListRow key={need.id} title={NEEDS_A_SOURCE} detail={`“${need.quote}”`} detailText={need.quote} extra={<Facts facts={[...(need.reason ? [need.reason] : []), day(need)]} />} chevron onPress={() => onOpen(need.id)} />
      ))}
    </>
  )
}

/** One mark's page. The reason is kept on Return, on leaving the field and on going back. */
export function NeedPage({
  needId,
  focus,
  onClose,
  onGo,
  onLink,
  pop,
}: {
  needId: string
  focus: boolean
  onClose: () => void
  onGo: (words: CanvasBodySelection) => void
  onLink: (words: CanvasBodySelection) => void
  pop: () => void
}) {
  const { activeDocument, applyDocumentOperation, liveRole } = useStudio()
  const section = activeDocument?.sections.find((each) => each[`need:${needId}`])
  const need = section && sourceNeedsOf(section).find(({ id }) => id === needId)
  const kept = need?.reason ?? ''
  const [typed, setTyped] = useState(kept)
  const keep = () => {
    if (typed.trim() !== kept) applyDocumentOperation((doc) => setSourceNeedReason(doc, needId, typed))
  }
  const leave = useRef(keep)
  useEffect(() => {
    leave.current = keep
  })
  useEffect(() => () => leave.current(), [])
  const field = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  useEffect(() => {
    if (focus) field.current?.focus()
  }, [focus])
  if (!section || !need) return null
  const words = { sectionId: section.id, start: need.start, end: need.end, quote: need.quote }
  const may = roleLimit(liveRole, 'edit') === null
  const act = (run: (words: CanvasBodySelection) => void) => () => {
    onClose()
    run(words)
  }
  return (
    <>
      <ListGroup>
        <ListRow title={day(need)} detail={`“${need.quote}”`} detailText={need.quote} className="phone-properties__quote" />
        {!may && need.reason ? <ListRow title="Reason" detail={need.reason} className="phone-properties__quote" /> : null}
      </ListGroup>
      {may ? (
        <div className="phone-properties__form">
          <PhoneField label="Reason" value={typed} enterKeyHint="done" inputRef={field} onChange={setTyped} onBlur={keep} onReturn={() => field.current?.blur()} />
        </div>
      ) : null}
      <ListGroup>
        <ListRow title="Go to passage" tone="act" onPress={act(onGo)} />
        {may ? <ListRow title="Link source passage" tone="act" onPress={act(onLink)} /> : null}
        {may ? (
          <ListRow
            title="Remove"
            tone="destructive"
            onPress={() => {
              applyDocumentOperation((doc) => removeSourceNeed(doc, needId))
              pop()
            }}
          />
        ) : null}
      </ListGroup>
    </>
  )
}
