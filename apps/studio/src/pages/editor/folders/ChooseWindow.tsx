/**
 * WHERE IT GOES: one of a list, and Move (ADR 0262, ADR 0259 point 12). A page into a folder, a note into a
 * folder or a project. It is the New project window's own form, as Write from it is; on a phone its sheet.
 *
 * Precedent: `reference/patterns/folders-in-the-project-tree.md` and
 * `reference/patterns/turning-a-note-into-something.md`.
 */
import { useState, type KeyboardEvent } from 'react'
import { Bidi } from '@katib/ui'
import { OptionList } from '@/shared/phone/controls'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import '../../library/newProjectWindow.css'

export interface ChooseGroup {
  legend: string
  choices: readonly { id: string; label: string }[]
}

export function ChooseWindow({ title, groups, first, onClose: close, onMove }: { title: string; groups: readonly ChooseGroup[]; first?: string; onClose: () => void; onMove: (id: string) => void }) {
  const phone = useCompactShell()
  const [chosen, setChosen] = useState(first ?? groups[0]?.choices[0]?.id ?? '')
  const [moving, setMoving] = useState(false)
  const move = (id = chosen) => {
    setMoving(true)
    close()
    onMove(id)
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
                    <input type="radio" name="move-to" value={id} checked={id === chosen} onChange={() => setChosen(id)} onKeyDown={onKeyDown(id)} />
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
