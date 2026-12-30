/**
 * WHAT IS HEARD AS A PART STARTS (ADR 0238 P-3a): one line, typed in the Section card and on a page
 * of a phone's Properties, and standing over the part's words. A press on it there goes to where
 * it is typed.
 *
 * Precedent: `reference/patterns/a-run-of-show.md` (its Differences' Sound cue; NPR's script form,
 * whose music and sound stand apart from what is said).
 */
import { Decoration } from 'prosemirror-view'
import { saidOf, setPartNote, soundCueOf } from '@katib/core'
import { autoDir } from '@katib/ui'
import { ChoiceRow, PhoneField } from '@/shared/phone/controls'
import { useWrites } from '@/shared/projectLimit'
import { SentenceField } from '@/shared/SentenceField'
import { useStudio } from '@/features/session/StudioProvider'
import { headingDirection, lineDirectionKey } from '../canvas/headingLine'
import { attrString } from '../canvas/schema'
import { icon, toolButton } from '../canvas/sectionTools'
import type { TypeOnPage, TypePage, TypeParts, TypeRowProps } from '../typeParts'
import './break.css'

const fieldId = (sectionId: string) => `ed-insp-cue-${sectionId}`

/** The cue of a part somebody says, and how it is changed; null for a part nobody says. */
function useCue({ document: episode, format, section }: TypeRowProps) {
  const { changeDocument } = useStudio()
  if (!section || saidOf(section, format) === null) return null
  return {
    id: fieldId(section.id),
    cue: soundCueOf(section),
    keep: (text: string) => void changeDocument(episode.id, (doc) => setPartNote(doc, section.id, 'soundCue', text), `sound-cue:${section.id}`),
  }
}

export function SoundCueRow(props: TypeRowProps) {
  const edits = useWrites()
  const held = useCue(props)
  if (!held) return null
  const { id, cue, keep } = held
  if (props.push) return <ChoiceRow label="Sound cue" answer={cue.trim() || 'None'} onPress={() => props.push!(CUE_PAGE)} />
  return (
    <div className="ed-insp-row">
      <label className="w-label ed-insp-key" htmlFor={id}>Sound cue</label>
      <SentenceField
        id={id}
        className="w-value ed-insp-number bk-cue-field"
        autoComplete="off"
        placeholder="None"
        value={cue}
        {...edits.type((event) => keep(event.target.value))}
      />
    </div>
  )
}

function CuePage(props: TypeRowProps & { pop: () => void }) {
  const held = useCue(props)
  return held && (
    <div className="phone-properties__form">
      <PhoneField label="Sound cue" labelHidden multiline placeholder="None" enterKeyHint="done" value={held.cue} onChange={held.keep} onReturn={props.pop} />
    </div>
  )
}
const CUE_PAGE: TypePage = { title: 'Sound cue', Page: CuePage }

/** `VolumeIcon`'s shape, for the page the engine draws. */
const SPEAKER = 'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6M19.364 18.364a9 9 0 0 0 0-12.728'

/** Between a part's title and its words, on the side the title starts, in the cue's own direction. */
export const cuesPage: NonNullable<TypeParts['page']> = ({ document: episode, format, acts }): TypeOnPage | null => {
  const cues = new Map(episode.sections.flatMap((section) => {
    const cue = saidOf(section, format) === null ? '' : soundCueOf(section).trim()
    return cue ? [[section.id, cue] as const] : []
  }))
  if (cues.size === 0) return null
  const build = (id: string, cue: string, side: 'ltr' | 'rtl') => () => {
    const line = document.createElement('div')
    line.className = 'bk-cue'
    line.dir = side
    const words = document.createElement('bdi')
    words.textContent = cue
    Object.assign(words, autoDir(cue))
    const button = toolButton('bk-cue__words', `Sound cue: ${cue}`, () => acts.showField(id, fieldId(id), CUE_PAGE))
    button.title = 'Sound cue'
    button.append(icon(SPEAKER), words)
    line.append(button)
    return line
  }
  return {
    key: [...cues].map(([id, cue]) => `${id}:${cue}`).join('|'),
    draw: (state) => {
      const lines: Decoration[] = []
      state.doc.forEach((part, offset) => {
        const id = attrString(part, 'id')
        const cue = cues.get(id)
        if (!cue || part.firstChild?.type.name !== 'heading') return
        const side = headingDirection(part) ?? lineDirectionKey.getState(state) ?? 'ltr'
        lines.push(Decoration.widget(offset + 1 + part.firstChild.nodeSize, build(id, cue, side), { key: `cue:${side}:${id}:${cue}`, side: -1, stopEvent: () => true, ignoreSelection: true }))
      })
      return lines
    },
  }
}
