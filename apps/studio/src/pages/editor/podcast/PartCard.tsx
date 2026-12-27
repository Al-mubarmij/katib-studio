/**
 * HOW A PART IS SAID AND HOW LONG IT IS (ADR 0238 P-1b): the rows of the Section card and of a
 * phone's Properties, and the words after a part's title.
 *
 * Precedent: `reference/patterns/a-planned-length.md` (Rundown Creator's Est. Duration beside the
 * time the words take; Rundown Studio's length typed in its place).
 */
import { useId } from 'react'
import {
  formatLength,
  heldBeatSecondsIn,
  lengthIsApart,
  partLength,
  plansLengths,
  SAID,
  saidOf,
  setPlannedSeconds,
  setSaid,
  timeOf,
  type Format,
  type Said,
  type Section,
  type StudioDocument,
} from '@katib/core'
import { ChoiceRow, FactRow, OptionList } from '@/shared/phone/controls'
import { useWrites } from '@/shared/projectLimit'
import { useStudio } from '@/features/session/StudioProvider'
import { speaksTheInterface, toolButton } from '../canvas/sectionTools'
import { LengthField } from '../typeViews/LengthField'
import type { TypeOnPage, TypeParts, TypeRowProps } from '../typeParts'

const CHOICES = (Object.keys(SAID) as Said[]).map((id) => ({ id, label: SAID[id] }))

const fieldId = (sectionId: string) => `ed-insp-length-${sectionId}`

const lengthOf = (document: StudioDocument, section: Section, format: Format, tempo: number) =>
  partLength(section, format, tempo, heldBeatSecondsIn(document, section.id, format))

/** Said, then Length, then how long the words take where a read part has a length typed. The run of
 *  show on a phone has them in two groups, so it asks for one half at a time. */
export function PartRows({ document, format, section, tempo, push, only }: TypeRowProps & { only?: 'said' | 'length' }) {
  const { changeDocument } = useStudio()
  const edits = useWrites()
  const saidId = useId()
  const length = section && lengthOf(document, section, format, tempo)
  if (!section || !length) return null
  const say = (said: Said) => void changeDocument(document.id, (doc) => setSaid(doc, section.id, said, format))
  const words = length.said !== 'read' || length.planned === undefined || length.words === 0 ? null : `≈ ${formatLength(length.words)}`
  const field = (
    <LengthField
      key={section.id}
      id={fieldId(section.id)}
      // A break's is the ads', and its words add their own.
      label={lengthIsApart(section, format) ? 'Ads' : 'Length'}
      planned={length.planned}
      // What it adds with none typed, greyed: a read part's words' time, or nothing.
      placeholder={formatLength(length.open ? 0 : length.seconds)}
      place={push ? 'phone' : 'card'}
      onKeep={(seconds) => void changeDocument(document.id, (doc) => setPlannedSeconds(doc, section.id, seconds))}
    />
  )
  if (push)
    return (
      <>
        {only === 'length' ? null : <ChoiceRow label="Said" answer={SAID[length.said]} onPress={() => push({ title: 'Said', Page: SaidPage })} />}
        {only === 'said' ? null : field}
        {words && only !== 'said' ? <FactRow label="Words take" value={words} /> : null}
      </>
    )
  return (
    <>
      <div className="ed-insp-row">
        <label className="w-label ed-insp-key" htmlFor={saidId}>Said</label>
        <span className="w-value ed-insp-val">
          <select id={saidId} className="w-value ed-insp-select" value={length.said} {...edits.choose((event) => say(event.target.value as Said))}>
            {CHOICES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </span>
      </div>
      {field}
      {words ? (
        <div className="ed-insp-row">
          <span className="w-label ed-insp-key">Words take</span>
          <span className="w-value ed-insp-val">{words}</span>
        </div>
      ) : null}
    </>
  )
}

function SaidPage({ document, format, section, pop }: TypeRowProps & { pop: () => void }) {
  const { changeDocument } = useStudio()
  if (!section) return null
  return (
    <OptionList
      legend="Said"
      options={CHOICES}
      value={saidOf(section, format) ?? 'read'}
      onChoose={(id, how) => {
        void changeDocument(document.id, (doc) => setSaid(doc, section.id, id as Said, format))
        if (how === 'tap') pop()
      }}
    />
  )
}

/** After each title: how the part is said, and its length. A press goes to its Length. */
export const partsPage: NonNullable<TypeParts['page']> = ({ document: piece, format, tempo, acts }): TypeOnPage | null => {
  if (!plansLengths(format)) return null
  const parts = new Map(
    piece.sections.flatMap((section) => {
      const length = lengthOf(piece, section, format, tempo)
      if (!length) return []
      const time = timeOf(length)
      return [[section.id, { time, line: time ? `${SAID[length.said]} · ${time}` : SAID[length.said] }]] as const
    }),
  )
  return {
    key: [...parts].map(([id, { line }]) => `${id}:${line}`).join('|'),
    heading: (sectionId) => {
      const line = parts.get(sectionId)?.line
      if (!line) return null
      return {
        key: line,
        build: () => {
          const button = toolButton('ed-chip ed-chip--mark pc-heading-note', line, () => acts.showField(sectionId, fieldId(sectionId)))
          // English words in a line that may run right to left: the button stands by the line's way.
          const words = document.createElement('bdi')
          words.dir = 'ltr'
          words.textContent = line
          button.append(words)
          speaksTheInterface(button)
          return button
        },
      }
    },
    smallLine: (sectionId) => parts.get(sectionId)?.time ?? null,
  }
}
