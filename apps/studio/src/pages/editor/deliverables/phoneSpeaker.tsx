/**
 * WHO SPEAKS A SHOT, ON A PHONE (ADR 0257 VD-13; ADR 0247): the screen the shot's Speaker row opens.
 * The names already used, the one the shot has ticked, then New speaker and Rename, each a screen
 * with one field. Return and Back both keep the name, since a phone saves as it changes. The desk's
 * field is `SpeakerField.tsx`; what a speaker is, is core's (`speakers.ts`).
 *
 * Precedent: `reference/patterns/who-speaks-a-line.md` (Descript's label menu, with New speaker and
 * the rename in it), in the rows of `reference/patterns/controls-on-a-phone.md`.
 */
import { useMemo, useState } from 'react'
import { renameSpeaker, setSpeaker, speakerName, speakerOffers, type ShotListRow } from '@katib/core'
import { OptionList, PhoneField } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import type { DeliverablesViewProps } from './DeliverablesView'
import { InstrumentScreen, useRemovalNotice } from './phoneInstrument'

export interface PhoneSpeakerProps extends Pick<DeliverablesViewProps, 'document' | 'ownWords' | 'onEdit'> {
  row: ShotListRow
  /** The column's word, in the project's language. */
  label: string
  /** The shot's screen, by its title. */
  shotTitle: string
  onClose: () => void
}

const NEW_SPEAKER = 'New speaker'
const RENAME = 'Rename'
const HELP = 'deliverable.shot-list'
const focus = (field: HTMLElement | null) => field?.focus()

export function PhoneSpeaker({ document: doc, ownWords, onEdit, row, label, shotTitle, onClose }: PhoneSpeakerProps) {
  const offers = useMemo(() => speakerOffers(doc, ownWords), [doc, ownWords])
  const notify = useRemovalNotice()
  const kept = row.row.speaker ?? ''
  const [naming, setNaming] = useState<typeof NEW_SPEAKER | typeof RENAME | null>(null)
  const [typed, setTyped] = useState('')

  if (naming) {
    const keep = () => {
      const name = speakerName(typed)
      if (!name || name === kept) return
      if (naming === NEW_SPEAKER) onEdit((current) => setSpeaker(current, row.id, name))
      else {
        onEdit((current) => renameSpeaker(current, kept, name))
        notify(`Renamed “${kept}” to “${name}”.`)
      }
    }
    return (
      <InstrumentScreen
        key={naming}
        title={naming}
        back={{
          accessibleName: backTo(label),
          onBack: () => {
            keep()
            setNaming(null)
          },
        }}
        helpTopic={HELP}
        pushed
      >
        <div className="phone-fields">
          <PhoneField
            label={label}
            value={typed}
            enterKeyHint="done"
            inputRef={focus}
            onChange={setTyped}
            onReturn={() => {
              keep()
              onClose()
            }}
          />
        </div>
      </InstrumentScreen>
    )
  }

  const open = (what: typeof NEW_SPEAKER | typeof RENAME, from: string) => {
    setTyped(from)
    setNaming(what)
  }
  return (
    <InstrumentScreen key="names" title={label} back={{ accessibleName: backTo(shotTitle), onBack: onClose }} helpTopic={HELP} pushed>
      <OptionList
        legend={label}
        options={[{ id: '', label: '—' }, ...offers.map((name) => ({ id: name, label: name }))]}
        value={kept}
        onChoose={(name) => {
          onEdit((current) => setSpeaker(current, row.id, name))
          onClose()
        }}
      />
      <ListGroup>
        <ListRow title={NEW_SPEAKER} tone="act" onPress={() => open(NEW_SPEAKER, '')} />
        {kept ? <ListRow title={RENAME} tone="act" onPress={() => open(RENAME, kept)} /> : null}
      </ListGroup>
    </InstrumentScreen>
  )
}
