/**
 * IF IT RUNS LONG (ADR 0238 P-3b): whether a part stays, or its place among those that go first, in
 * the Section card and on a page of a phone's Properties. A break and a sponsor's read stay, and
 * say so with the lock.
 *
 * Precedent: `reference/patterns/a-run-of-show.md` (Runsheet's cut list, whose breaks and reads
 * "don't move").
 */
import { useId } from 'react'
import { cutFirst, hasRunOfShow, isFixed, setCutPlace } from '@katib/core/cutOrder'
import { ChoiceRow, FactRow, OptionList } from '@/shared/phone/controls'
import { LockIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import { useStudio } from '@/features/session/StudioProvider'
import type { TypeRowProps } from '../typeParts'

const LABEL = 'If it runs long'
export const STAYS = 'Stays'

const ENDINGS: Readonly<Record<string, string>> = { one: 'st', two: 'nd', few: 'rd' }
const ordinals = new Intl.PluralRules('en', { type: 'ordinal' })
/** "Cut 1st", "Cut 2nd". */
export const cutWord = (place: number) => `Cut ${place}${ENDINGS[ordinals.select(place)] ?? 'th'}`

function useCutPlace({ document: episode, format, section }: TypeRowProps) {
  const { changeDocument } = useStudio()
  if (!section || !hasRunOfShow(format)) return null
  const order = cutFirst(episode, format)
  const at = order.findIndex(({ id }) => id === section.id)
  return {
    fixed: isFixed(section, format),
    value: String(at),
    word: at === -1 ? STAYS : cutWord(at + 1),
    choices: [{ id: '-1', label: STAYS }, ...Array.from({ length: at === -1 ? order.length + 1 : order.length }, (_, place) => ({ id: String(place), label: cutWord(place + 1) }))],
    choose: (id: string) => void changeDocument(episode.id, (doc) => setCutPlace(doc, section.id, id === '-1' ? null : Number(id), format)),
  }
}

export function CutPlaceRow(props: TypeRowProps) {
  const id = useId()
  const edits = useWrites()
  const held = useCutPlace(props)
  if (!held) return null
  if (props.push) return held.fixed ? <FactRow label={LABEL} value={STAYS} /> : <ChoiceRow label={LABEL} answer={held.word} onPress={() => props.push!({ title: LABEL, Page: CutPlacePage })} />
  return (
    <div className="ed-insp-row">
      {held.fixed ? <span className="w-label ed-insp-key">{LABEL}</span> : <label className="w-label ed-insp-key" htmlFor={id}>{LABEL}</label>}
      <span className="w-value ed-insp-val ep-stays">
        {held.fixed ? (
          <>
            {STAYS} <LockIcon size={14} />
          </>
        ) : (
          <select id={id} className="w-value ed-insp-select" value={held.value} {...edits.choose((event) => held.choose(event.target.value))}>
            {held.choices.map(({ id: place, label }) => <option key={place} value={place}>{label}</option>)}
          </select>
        )}
      </span>
    </div>
  )
}

function CutPlacePage(props: TypeRowProps & { pop: () => void }) {
  const held = useCutPlace(props)
  return held && (
    <OptionList
      legend={LABEL}
      options={held.choices}
      value={held.value}
      onChoose={(id, how) => {
        held.choose(id)
        if (how === 'tap') props.pop()
      }}
    />
  )
}
