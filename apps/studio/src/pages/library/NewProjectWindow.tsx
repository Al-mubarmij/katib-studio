/**
 * Precedent: reference/patterns/a-create-button-and-its-menu.md, the New project window
 * (Pages' template chooser, Xcode's and Android Studio's New Project, Final Cut's New Project
 * window: the kinds, a Language pop-up, Cancel and Create), with
 * reference/patterns/a-window-on-a-phone.md for its sheet on a phone. Every word it shows is
 * in one of them (ADR 0237).
 */
/**
 * THE NEW PROJECT WINDOW (the owner's ruling of 2026-09-26: the language is chosen when the
 * project is made, "just an option to be selected before creating the project"). The
 * library's New project button, the phone's create button and File ▸ New project… open it.
 *
 * On the desk, a `StudioWindow`: the offered project types as one choice, the first picked;
 * at its foot, the Language pop-up (File ▸ Language's rows, in its words) at the leading
 * edge and Cancel and Create at the trailing edge, as Pages lays out its template chooser.
 * Enter on a type creates, a double-click on a type creates, Escape cancels.
 *
 * On a phone, the same window is a full-height sheet with Cancel and Create in its top bar;
 * the types are a list with a tick, and Language is one row showing the choice, which opens
 * its list in place with Back, as an iOS form shows a choice (`windowPages.tsx`).
 *
 * The Language opens on the writer's last choice or, before any, the device's
 * (`newProjectLanguageChoice`). Create makes the project in it and remembers it; Cancel
 * changes nothing. After that, File ▸ Language and the status bar change it, as ever.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { PROJECT_LANGUAGE_CHOICES, listOfferedProjectTypes, newProjectLanguageChoice } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { CheckIcon } from '@/shared/icons'
import { StudioWindow, WindowListRow, WindowPageBar, useWindowPages } from '@/shared/windowPages'
import './newProjectWindow.css'

const TITLE = 'New project'
/** The Language row's id on a phone, where Back returns the keyboard. */
const LANGUAGE_ROW = 'np-language-row'
/** Where this device keeps the language a project was last made in (`viewState`). */
const LANGUAGE_KEY = 'katib.newProject.language'

/** The device's languages, in its order of preference (`navigator.languages`). */
function deviceLanguages(): readonly string[] {
  return navigator.languages?.length ? navigator.languages : [navigator.language]
}

export function NewProjectWindow() {
  const { newProjectWindowOpen: open, closeNewProjectWindow, createProjectOfType } = useStudio()
  // The language the window opens on: the writer's last choice, kept on this device with
  // their other view state; before any choice, the device's own.
  const { viewState } = useStudioStorage()
  const startLanguage = useCallback(
    () => newProjectLanguageChoice(viewState.get(LANGUAGE_KEY), deviceLanguages()),
    [viewState],
  )
  const types = useMemo(() => listOfferedProjectTypes(), [])
  const [typeId, setTypeId] = useState(types[0]?.id ?? '')
  const [language, setLanguage] = useState(startLanguage)
  // Create opens the new project, whose page takes the caret; Cancel gives the keyboard back.
  const [creating, setCreating] = useState(false)
  const pages = useWindowPages(open)
  // Whether the language list's last click came from the keyboard (Space, or the arrows,
  // which click the radio they move to in some engines): those only move the choice. A tap
  // chooses and goes back. The click a label hands its radio carries no pointer detail in
  // WebKit, so the keyboard is what is recorded.
  const keyedRef = useRef(false)

  // Each opening starts on the first type and the remembered language.
  useEffect(() => {
    if (!open) return
    setTypeId(types[0]?.id ?? '')
    setLanguage(startLanguage())
    setCreating(false)
  }, [open, types, startLanguage])

  const create = (id: string = typeId) => {
    if (!id) return
    setCreating(true)
    closeNewProjectWindow()
    viewState.set(LANGUAGE_KEY, language.id)
    void createProjectOfType(id, language.id)
  }

  // Enter on a type creates it, as Return presses a chooser's default button.
  const onTypeKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>, id: string) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    create(id)
  }

  const choose = (id: string) => setLanguage((current) => PROJECT_LANGUAGE_CHOICES.find((choice) => choice.id === id) ?? current)

  // Cancel and Create: the sheet's top bar on a phone, the window's foot on the desk.
  const cancel = (
    <button type="button" className="ed-control sw-cancel" onClick={closeNewProjectWindow}>
      Cancel
    </button>
  )
  const createButton = (
    <button type="button" className="ed-control ed-control--primary sw-confirm" onClick={() => create()}>
      Create
    </button>
  )

  const pickLanguage = (
    <label className="np-language">
      <span className="w-label">Language</span>
      <select className="ed-control np-language__select" value={language.id} onChange={(event) => choose(event.target.value)}>
        {PROJECT_LANGUAGE_CHOICES.map((choice) => (
          <option key={choice.id} value={choice.id}>
            {choice.label}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <StudioWindow
      open={open}
      title={TITLE}
      onClose={closeNewProjectWindow}
      variant="new-project"
      headerStart={pages.phone ? cancel : null}
      headerEnd={pages.phone ? createButton : null}
      returnsFocus={!creating}
    >
      <div className="np" ref={pages.rootRef}>
        <div className="np-main" hidden={pages.phone && pages.pushed}>
          {/* The types: one choice, a real radio each (the studio's choice list). A
              double-click on one creates it, as in Pages' and Xcode's choosers. */}
          <div className="np-choices" role="radiogroup" aria-label="Project type">
            {types.map((type) => (
              <label key={type.id} className="np-choice" onDoubleClick={() => create(type.id)}>
                <input
                  type="radio"
                  name="np-type"
                  value={type.id}
                  checked={typeId === type.id}
                  onChange={() => setTypeId(type.id)}
                  onKeyDown={(event) => onTypeKeyDown(event, type.id)}
                />
                <span className="w-value np-choice__name">{type.label}</span>
                <span className="np-choice__tick" aria-hidden="true">
                  <CheckIcon size={18} />
                </span>
              </label>
            ))}
          </div>
          {pages.phone ? (
            <ul className="sw-list np-rows">
              <li>
                <WindowListRow id={LANGUAGE_ROW} onOpen={() => pages.push(LANGUAGE_ROW)}>
                  <span className="w-value">Language</span>{' '}
                  <span className="w-meta np-rows__value">{language.label}</span>
                </WindowListRow>
              </li>
            </ul>
          ) : null}
        </div>
        {pages.phone ? (
          <div className="np-page" hidden={!pages.pushed}>
            <WindowPageBar windowTitle={TITLE} onBack={pages.pop} heading="Language" />
            <div className="np-choices" role="radiogroup" aria-label="Language">
              {PROJECT_LANGUAGE_CHOICES.map((choice) => (
                <label key={choice.id} className="np-choice">
                  <input
                    type="radio"
                    name="np-language"
                    value={choice.id}
                    checked={language.id === choice.id}
                    onChange={() => setLanguage(choice)}
                    // A tap goes back to the form with the choice, as an iOS form's choice
                    // list does; Space and the arrow keys only move the choice.
                    onKeyDown={() => {
                      keyedRef.current = true
                    }}
                    onKeyUp={() => {
                      window.setTimeout(() => {
                        keyedRef.current = false
                      })
                    }}
                    onClick={() => {
                      if (!keyedRef.current) pages.pop()
                    }}
                  />
                  <span className="w-value np-choice__name">{choice.label}</span>
                  <span className="np-choice__tick" aria-hidden="true">
                    <CheckIcon size={18} />
                  </span>
                </label>
              ))}
            </div>
          </div>
        ) : (
          <div className="np-footer">
            {pickLanguage}
            {cancel}
            {createButton}
          </div>
        )}
      </div>
    </StudioWindow>
  )
}
