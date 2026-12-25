/**
 * THE PRONUNCIATION LIST ON A PHONE, AND A TERM (ADR 0247 P3A; the phone design's §7.7).
 * Rows of 64, the term and how to say it; the create button "Add a term"; a term as a
 * record titled with the term, its five fields one under another, Return moving from one to
 * the next, and "Previous term · Next term" at the foot. A new term opens with Term focused
 * and is named "New term" until the term is typed; an empty new term is not kept on Back.
 * Remove is the record's More's last row, with Undo in the notice. The desk's list is
 * untouched (`DeliverablesView.tsx`).
 *
 * Precedent: `reference/patterns/the-instruments-on-a-phone.md` and
 * `reference/patterns/a-table-or-grid-on-a-phone.md` (Numbers' form on iPhone), laid out by
 * the phone design's §7.7 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useEffect, useRef, useState } from 'react'
import { outgoingOf, shownFile, addPronunciationTerm, pronunciationCsv, removePronunciationTerm, setPronunciationField, type PronunciationTerm } from '@katib/core'
import { CreateButton } from '@/pages/phone/CreateButton'
import { downloadFile } from '@/shared/download'
import { PhoneField } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { backTo } from '@/shared/phone/phoneWords'
import { ListRow, PlainList } from '@/shared/phone/rows'
import { DESTRUCTIVE_ROWS, EmptyLine, InstrumentScreen, REMOVE_ROW, menuAct, useRemovalNotice } from './phoneInstrument'
import { deliveredIn } from './exportLabels'
import type { PhoneNodeProps } from './PhoneShotList'
import { useWrites } from '@/shared/projectLimit'

const NEW_TERM = 'New term'

type TermField = 'term' | 'respelling' | 'transliteration' | 'ipa' | 'variant'

const isEmpty = (term: PronunciationTerm) =>
  !term.term.trim() && !term.respelling.trim() && !(term.ipa ?? '').trim() && !(term.transliteration ?? '').trim() && !(term.variant ?? '').trim()

export function PhonePronunciation({ document: doc, language, project, profile, deliverables, node, back, onEdit }: PhoneNodeProps) {
  const terms = deliverables.terms ?? []
  const [openId, setOpenId] = useState<string | null>(null)
  // The term made from the create button, focused on Term and dropped if it stays empty.
  const [newId, setNewId] = useState<string | null>(null)
  const index = terms.findIndex((term) => term.id === openId)
  const notify = useRemovalNotice()

  const add = () => {
    const id = crypto.randomUUID()
    onEdit((current) => addPronunciationTerm(current, id))
    setNewId(id)
    setOpenId(id)
  }
  const close = () => {
    const open = terms.find((term) => term.id === openId)
    if (open && open.id === newId && isEmpty(open)) onEdit((current) => removePronunciationTerm(current, open.id))
    setNewId(null)
    setOpenId(null)
  }

  if (index >= 0) {
    const term = terms[index]!
    return (
      <TermRecord
        key="record"
        term={term}
        listTitle={node.label}
        first={index === 0}
        last={index === terms.length - 1}
        focusTerm={term.id === newId}
        onStep={(by) => setOpenId(terms[index + by]?.id ?? term.id)}
        onClose={close}
        onEdit={(field, value) =>
          onEdit((current) => setPronunciationField(current, term.id, field, value), `deliverables:term:${term.id}:${field}`)
        }
        onRemove={() => {
          onEdit((current) => removePronunciationTerm(current, term.id))
          setNewId(null)
          setOpenId(null)
          notify(term.term.trim() ? `Removed “${term.term.trim()}”.` : 'Removed the term.')
        }}
      />
    )
  }

  return (
    <InstrumentScreen
      key="list"
      title={node.label}
      back={back}
      helpTopic="deliverable.pronunciation"
      rows={[menuAct('download-csv', 'Download CSV', () => downloadFile(shownFile(doc, outgoingOf(project).numerals, (shown) => pronunciationCsv(shown, deliveredIn(profile, { document: doc, language, project }).chrome))))]}
    >
      {terms.length === 0 ? (
        <EmptyLine>No terms yet.</EmptyLine>
      ) : (
        <PlainList>
          {terms.map((term) => (
            <ListRow
              key={term.id}
              title={term.term.trim() || NEW_TERM}
              detail={term.respelling.trim() || (term.ipa ?? '').trim() || undefined}
              chevron
              onPress={() => setOpenId(term.id)}
            />
          ))}
        </PlainList>
      )}
      <CreateButton label="Add a term" onPress={add} />
    </InstrumentScreen>
  )
}

interface TermRecordProps {
  term: PronunciationTerm
  listTitle: string
  first: boolean
  last: boolean
  focusTerm: boolean
  onStep: (by: -1 | 1) => void
  onClose: () => void
  onEdit: (field: TermField, value: string) => void
  onRemove: () => void
}

function TermRecord({ term, listTitle, first, last, focusTerm, onStep, onClose, onEdit, onRemove }: TermRecordProps) {
  const edits = useWrites()
  const refs = {
    term: useRef<HTMLInputElement | HTMLTextAreaElement>(null),
    respelling: useRef<HTMLInputElement | HTMLTextAreaElement>(null),
    transliteration: useRef<HTMLInputElement | HTMLTextAreaElement>(null),
    ipa: useRef<HTMLInputElement | HTMLTextAreaElement>(null),
    variant: useRef<HTMLInputElement | HTMLTextAreaElement>(null),
  }
  // A new term opens with Term focused, so the keyboard is up for the word (§7.7).
  useEffect(() => {
    if (focusTerm) refs.term.current?.focus()
    // Once, when the record opens on a new term.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTerm])
  const name = term.term.trim() || NEW_TERM
  const removeLabel = `Remove ${term.term.trim() || 'this term'}`
  return (
    <InstrumentScreen
      key="record"
      title={name}
      back={{ accessibleName: backTo(listTitle), onBack: onClose }}
      helpTopic="deliverable.pronunciation"
      pushed
      rows={[edits.row(menuAct(REMOVE_ROW, removeLabel, onRemove))]}
      destructive={DESTRUCTIVE_ROWS}
    >
      <div className="phone-fields">
        <PhoneField
          label="Term"
          value={term.term}
          multiline
          enterKeyHint="next"
          inputRef={refs.term}
          onChange={(value) => onEdit('term', value)}
          onReturn={() => refs.respelling.current?.focus()}
        />
        <PhoneField
          label="Say it like"
          value={term.respelling}
          placeholder="chur-NOH-bil"
          multiline
          enterKeyHint="next"
          inputRef={refs.respelling}
          onChange={(value) => onEdit('respelling', value)}
          onReturn={() => refs.transliteration.current?.focus()}
        />
        <PhoneField
          label="Transliteration (optional)"
          value={term.transliteration ?? ''}
          multiline
          enterKeyHint="next"
          inputRef={refs.transliteration}
          onChange={(value) => onEdit('transliteration', value)}
          onReturn={() => refs.ipa.current?.focus()}
        />
        <PhoneField
          label="IPA (optional)"
          value={term.ipa ?? ''}
          multiline
          enterKeyHint="next"
          inputRef={refs.ipa}
          onChange={(value) => onEdit('ipa', value)}
          onReturn={() => refs.variant.current?.focus()}
        />
        <PhoneField
          label="Variant (optional)"
          value={term.variant ?? ''}
          multiline
          enterKeyHint="done"
          inputRef={refs.variant}
          onChange={(value) => onEdit('variant', value)}
          onReturn={() => refs.variant.current?.blur()}
        />
      </div>
      <DockedToolbar
        label={name}
        start={{ label: 'Previous term', onPress: () => onStep(-1), disabled: first }}
        end={{ label: 'Next term', onPress: () => onStep(1), disabled: last }}
      />
    </InstrumentScreen>
  )
}
