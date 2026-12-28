/**
 * MOVE TO A PROJECT… (ADR 0262): the projects there are, and under them the kinds a new one can be. It is
 * the New project window's own form, as Write from it is; on a phone its sheet.
 *
 * Precedent: `reference/patterns/turning-a-note-into-something.md`.
 */
import { useState, type KeyboardEvent } from 'react'
import { projectTypeIdOf } from '@katib/core'
import { Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { OptionList } from '@/shared/phone/controls'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import { projectsFor } from './moveNote'
import { newProjects } from './noteActs'
import '../../library/newProjectWindow.css'

/** Before the id of a kind of project, which is not one there is. */
const NEW = 'new:'

interface MoveWindowProps {
  onClose: () => void
  onMove: (to: { projectId: string } | { typeId: string }) => void
  /** Where it can go, when that is one kind of project. */
  to?: { title: string; typeId: string }
}

export default function MoveWindow({ onClose: close, onMove, to }: MoveWindowProps) {
  const title = to?.title ?? 'Move to a project'
  const ofKind = (typeId: string | null) => to === undefined || to.typeId === typeId
  const phone = useCompactShell()
  const studio = useStudio()
  const [groups] = useState(() =>
    [
      { legend: 'Projects', choices: projectsFor(studio).filter((project) => ofKind(projectTypeIdOf(project))).map(({ id, title: name }) => ({ id, label: name })) },
      { legend: 'New project', choices: newProjects().filter(({ id }) => ofKind(id)).map(({ id, label }) => ({ id: `${NEW}${id}`, label })) },
    ].filter(({ choices }) => choices.length > 0),
  )
  const [chosen, setChosen] = useState(groups[0]?.choices[0]?.id ?? '')
  const [moving, setMoving] = useState(false)
  const move = (id = chosen) => {
    setMoving(true)
    close()
    onMove(id.startsWith(NEW) ? { typeId: id.slice(NEW.length) } : { projectId: id })
  }
  const onKeyDown = (id: string) => (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    move(id)
  }
  return (
    <StudioWindow
      open
      title={title}
      onClose={close}
      variant="new-project"
      headerEnd={null}
      returnsFocus={!moving}
      phone={{ title, close: null, cancel: close, act: { label: 'Move', onAct: () => move(), disabled: chosen === '' } }}
    >
      {phone ? (
        <div className="phone-new-project">
          {groups.map(({ legend, choices }) => (
            <OptionList key={legend} legend={legend} headed options={choices} value={chosen} onChoose={(id) => setChosen(id)} />
          ))}
        </div>
      ) : (
        <div className="np">
          <div className="np-choices" role="radiogroup" aria-label={title}>
            {groups.map(({ legend, choices }) => (
              <div key={legend} role="group" aria-label={legend} style={{ display: 'contents' }}>
                <p className="w-label np-group" aria-hidden="true">
                  {legend}
                </p>
                {choices.map(({ id, label }) => (
                  <label key={id} className="np-choice" onDoubleClick={() => move(id)}>
                    <input type="radio" name="move-note" value={id} checked={id === chosen} onChange={() => setChosen(id)} onKeyDown={onKeyDown(id)} />
                    <span className="w-value np-choice__name">
                      <Bidi>{label}</Bidi>
                    </span>
                  </label>
                ))}
              </div>
            ))}
          </div>
          <div className="np-footer">
            <button type="button" className="ed-control sw-cancel" onClick={close}>
              Cancel
            </button>
            <button type="button" className="ed-control ed-control--primary sw-confirm" onClick={() => move()}>
              Move
            </button>
          </div>
        </div>
      )}
    </StudioWindow>
  )
}
