/**
 * WRITE FROM IT (ADR 0261): the window that turns something found into a piece with its proof attached.
 * On the desk it is the New project window's own form, the choices as one list, Language at the foot's
 * leading edge, Cancel and the act at its end; on a phone it is that window's sheet, with Add to a
 * project… under Language as a row that pushes its list. In a project that holds writing already, the
 * choices are its documents and there is no language to choose.
 *
 * Any instrument that ends in something found opens it: it is given the sentence and what it rests on.
 *
 * Precedent: `reference/patterns/a-piece-started-from-something-found.md`.
 */
import { useState, type KeyboardEvent } from 'react'
import type { StudioDocument } from '@katib/core'
import { PROJECT_LANGUAGE_CHOICES } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { ChoiceRow, OptionList } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { StudioWindow } from '@/shared/StudioWindow'
import { Tooltip } from '@/shared/Tooltip'
import { useCompactShell } from '@/shared/useCompactShell'
import { useWriteFromIt, type Choice } from './useWriteFromIt'
import type { Found } from './withProof'
// The New project window's own form (its head comment).
import '../../library/newProjectWindow.css'

const TITLE = 'Write from it'
const TO_PROJECT = 'Add to a project'
const NO_OTHER = 'No other project yet.'

export default function WriteFromIt({ doc, found, onClose }: { doc: StudioDocument; found: Found; onClose: () => void }) {
  const phone = useCompactShell()
  const { pages, first, types, others, language: now, become, putIn, copyTo } = useWriteFromIt(doc, found)
  const becomes = pages.length === 0
  const choices = becomes ? types : pages
  const [page, setPage] = useState<'here' | 'language' | 'project'>(choices.length === 0 ? 'project' : 'here')
  const [chosen, setChosen] = useState(first ?? choices[0]?.id ?? '')
  const [target, setTarget] = useState(others[0]?.id ?? '')
  const [language, setLanguage] = useState(now)
  const [acting, setActing] = useState(false)

  const elsewhere = page === 'project'
  const alone = others.length === 0
  const id = elsewhere ? target : chosen
  const act = (choice = id) => {
    if (!choice) return
    setActing(true)
    onClose()
    void (elsewhere ? copyTo(choice) : becomes ? become(choice, language.id) : putIn(choice))
  }
  const says = becomes && !elsewhere ? 'Create' : 'Add'
  const listed = elsewhere ? others : choices
  const choose = elsewhere ? setTarget : setChosen
  const legend = elsewhere ? 'Project' : becomes ? 'Project type' : 'Document'
  const back = page !== 'here' && choices.length > 0 ? () => setPage('here') : undefined
  const pickLanguage = (to: string) => setLanguage((now) => PROJECT_LANGUAGE_CHOICES.find((one) => one.id === to) ?? now)

  return (
    <StudioWindow
      open
      title={elsewhere ? TO_PROJECT : TITLE}
      onClose={onClose}
      variant="new-project"
      headerEnd={null}
      returnsFocus={!acting}
      phone={{
        title: page === 'language' ? 'Language' : elsewhere ? TO_PROJECT : TITLE,
        close: null,
        cancel: back ? undefined : onClose,
        back: back && { accessibleName: backTo(TITLE), onBack: back },
        act: page === 'language' ? undefined : { label: says, onAct: () => act(), disabled: id === '' },
      }}
    >
      {phone ? (
        <div className="phone-new-project">
          {page === 'language' ? (
            <OptionList
              legend="Language"
              options={PROJECT_LANGUAGE_CHOICES.map(({ id: code, label }) => ({ id: code, label }))}
              value={language.id}
              onChoose={(to, how) => {
                pickLanguage(to)
                if (how === 'tap') setPage('here')
              }}
            />
          ) : (
            <>
              <OptionList legend={legend} options={listed.map(({ id: one, label, detail }) => ({ id: one, label, help: detail }))} value={id} onChoose={choose} />
              {elsewhere ? null : (
                <ListGroup>
                  {becomes ? <ChoiceRow label="Language" answer={language.label} onPress={() => setPage('language')} /> : null}
                  <ListRow title="Add to a project…" chevron disabled={alone} reason={NO_OTHER} onPress={() => setPage('project')} />
                </ListGroup>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="np">
          <div className="np-choices">
            <div role="radiogroup" aria-label={legend} style={{ display: 'contents' }}>
              {listed.map((one) => (
                <Row key={one.id} of={one} group={legend} chosen={one.id === id} onChoose={choose} onAct={act} />
              ))}
            </div>
            {elsewhere ? null : (
              <div>
                <Tooltip label={alone ? NO_OTHER : undefined}>
                  <button type="button" className="ed-control" aria-disabled={alone || undefined} onClick={() => (alone ? undefined : setPage('project'))}>
                    Add to a project…
                  </button>
                </Tooltip>
              </div>
            )}
          </div>
          <div className="np-footer">
            {becomes && !elsewhere ? (
              <label className="np-language">
                <span className="w-label">Language</span>
                <select className="ed-control np-language__select" value={language.id} onChange={(event) => pickLanguage(event.target.value)}>
                  {PROJECT_LANGUAGE_CHOICES.map(({ id: code, label }) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {elsewhere && back ? (
              <button type="button" className="ed-control" onClick={back}>
                Back
              </button>
            ) : null}
            <button type="button" className="ed-control sw-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="ed-control ed-control--primary sw-confirm" disabled={id === ''} onClick={() => act()}>
              {says}
            </button>
          </div>
        </div>
      )}
    </StudioWindow>
  )
}

/** One choice on the desk. Enter on it acts, and a double-click, as in the New project window. */
function Row({ of: { id, label }, group, chosen, onChoose, onAct }: { of: Choice; group: string; chosen: boolean; onChoose: (id: string) => void; onAct: (id: string) => void }) {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    onAct(id)
  }
  return (
    <label className="np-choice" onDoubleClick={() => onAct(id)}>
      <input type="radio" name={`write-from-it-${group}`} value={id} checked={chosen} onChange={() => onChoose(id)} onKeyDown={onKeyDown} />
      <span className="w-value np-choice__name">
        <Bidi>{label}</Bidi>
      </span>
    </label>
  )
}
