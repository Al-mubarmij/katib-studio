/**
 * THE NEW PROJECT WINDOW ON A PHONE (the owner's ruling of 2026-09-26; the phone design's §4.3,
 * mock 06): the desk's window (`NewProjectWindow.tsx`, whose `useNewProject` holds what it
 * does) on the phone's window sheet (§3.2).
 *
 *  · Its bar: "Cancel" leading, "New project" as the title, "Create" last.
 *  · A card of the project types, 16px under the bar and with no heading over it (the rows say
 *    what they are), one row each: the type's name, and under it its one line from the pack; the
 *    chosen one ticked. The first is chosen as the window opens, as on the desk.
 *  · A card with one row, "Language", its value trailing (the writer's last choice on this
 *    device, or "Automatic" before any); a tap pushes File ▸ Language's rows as an option list
 *    inside the window, with Back, and a tap on one chooses it and comes back.
 *  · "Create" makes the project in that language, named after its type, and opens it.
 *
 * Its own chunk, fetched only when a phone opens the window.
 *
 * Precedent: `reference/patterns/a-create-button-and-its-menu.md` (the New project window) with
 * `reference/patterns/a-window-on-a-phone.md` and `reference/patterns/controls-on-a-phone.md`.
 */
import { useState } from 'react'
import { PROJECT_LANGUAGE_CHOICES } from '@katib/packs'
import { Sheet } from '@/shared/phone/Sheet'
import { ChoiceRow, OptionList } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup } from '@/shared/phone/rows'
import { NEW_PROJECT_TITLE, useNewProject } from './NewProjectWindow'

export default function PhoneNewProjectWindow() {
  const { open, close, types, typeId, setTypeId, language, choose, create } = useNewProject()
  const [choosingLanguage, setChoosingLanguage] = useState(false)
  return (
    <Sheet
      open={open}
      kind="window"
      title={choosingLanguage ? 'Language' : NEW_PROJECT_TITLE}
      onClose={close}
      close={null}
      cancel={choosingLanguage ? undefined : close}
      act={choosingLanguage ? undefined : { label: 'Create', onAct: () => create(), disabled: typeId === '' }}
      back={choosingLanguage ? { accessibleName: backTo(NEW_PROJECT_TITLE), onBack: () => setChoosingLanguage(false) } : undefined}
      className="phone-new-project"
    >
      {choosingLanguage ? (
        <OptionList
          legend="Language"
          options={PROJECT_LANGUAGE_CHOICES.map((choice) => ({ id: choice.id, label: choice.label }))}
          value={language.id}
          onChoose={(id, how) => {
            choose(id)
            if (how === 'tap') setChoosingLanguage(false)
          }}
        />
      ) : (
        <>
          <OptionList
            legend="Project type"
            options={types.map((type) => ({ id: type.id, label: type.label, help: type.blurb }))}
            value={typeId}
            onChoose={(id) => setTypeId(id)}
          />
          <ListGroup>
            <ChoiceRow label="Language" answer={language.label} onPress={() => setChoosingLanguage(true)} />
          </ListGroup>
        </>
      )}
    </Sheet>
  )
}
