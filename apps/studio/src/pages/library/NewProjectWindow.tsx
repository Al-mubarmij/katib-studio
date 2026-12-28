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
 * On a phone (the phone design's §4.3, mock 06), the same window on the phone's window sheet
 * (`PhoneNewProjectWindow.tsx`, fetched only on a phone): "Cancel", "New project", "Create";
 * the types as a card of rows, each its name and the pack's one line about it, the chosen one
 * ticked; and a card with one row, "Language", showing the choice, which pushes its list inside
 * the window with Back, as an iOS form shows a choice.
 *
 * The Language opens on the writer's last choice or, before any, the device's
 * (`newProjectLanguageChoice`). Create makes the project in it and remembers it; Cancel
 * changes nothing. After that, File ▸ Language and the status bar change it, as ever.
 */
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { PROJECT_LANGUAGE_CHOICES, listOfferedProjectTypes, newProjectLanguageChoice } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import './newProjectWindow.css'

/** The window's name, at every width. */
export const NEW_PROJECT_TITLE = 'New project'
/** Over the kinds that start from something the writer already has (ADR 0261). */
export const FROM_MATERIAL = 'Start from material'
/** The kinds of piece, and under them the ones that start from material (`ProjectType.fromMaterial`). */
export const inGroups = <T extends { fromMaterial?: true }>(types: readonly T[]) => ({
  pieces: types.filter((type) => !type.fromMaterial),
  fromMaterial: types.filter((type) => type.fromMaterial),
})
/** The phone's form of the window, its own chunk, fetched only on a phone. */
const PhoneNewProjectWindow = lazy(() => import('./PhoneNewProjectWindow'))
/** Where this device keeps the language a project was last made in (`viewState`). */
const LANGUAGE_KEY = 'katib.newProject.language'

/** The device's languages, in its order of preference (`navigator.languages`). */
function deviceLanguages(): readonly string[] {
  return navigator.languages?.length ? navigator.languages : [navigator.language]
}

/** The window, in the form of the window's class: the desk's, or a phone's. */
export function NewProjectWindow() {
  const phone = useCompactShell()
  const { newProjectWindowOpen: open } = useStudio()
  if (!phone) return <DeskNewProjectWindow />
  return open ? (
    <Suspense fallback={null}>
      <PhoneNewProjectWindow />
    </Suspense>
  ) : null
}

/**
 * What the window holds and does, at every width: the offered types and the one chosen, the
 * language it opens on, and Create, which makes the project in that language and remembers it.
 */
export function useNewProject() {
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

  const choose = (id: string) => setLanguage((current) => PROJECT_LANGUAGE_CHOICES.find((choice) => choice.id === id) ?? current)
  return { open, close: closeNewProjectWindow, types, typeId, setTypeId, language, choose, create, creating }
}

/** The desk's window (the head comment). */
function DeskNewProjectWindow() {
  const { open, close, types, typeId, setTypeId, language, choose, create, creating } = useNewProject()

  // Enter on a type creates it, as Return presses a chooser's default button.
  const onTypeKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>, id: string) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    create(id)
  }

  // Cancel and Create, at the window's foot.
  const cancel = (
    <button type="button" className="ed-control sw-cancel" onClick={close}>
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

  const choice = (type: (typeof types)[number]) => (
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
    </label>
  )
  const { pieces, fromMaterial } = inGroups(types)

  return (
    // No Close: the window ends in its act, Cancel and Create at its foot (`StudioWindow`).
    <StudioWindow open={open} title={NEW_PROJECT_TITLE} onClose={close} variant="new-project" headerEnd={null} returnsFocus={!creating}>
      <div className="np">
        <div>
          {/* The types: one choice, a real radio each (the studio's choice list). A
              double-click on one creates it, as in Pages' and Xcode's choosers. */}
          <div className="np-choices" role="radiogroup" aria-label="Project type">
            {pieces.map(choice)}
            <p className="w-label np-group">{FROM_MATERIAL}</p>
            {fromMaterial.map(choice)}
          </div>
        </div>
        <div className="np-footer">
          {pickLanguage}
          {cancel}
          {createButton}
        </div>
      </div>
    </StudioWindow>
  )
}
