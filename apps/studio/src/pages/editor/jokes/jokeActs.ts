/**
 * The rows a page of jokes has in the menus and the palette (ADR 0262): New joke and New set with File's other new
 * things, which a phone's create button takes, and Add take of the selection beside Add take.
 */
import { insertSectionAt } from '@katib/core'
import { JOKES_FORMAT, SET_FORMAT } from '@katib/packs/standUp'
import type { useStudio } from '@/features/session/StudioProvider'
import type { TypeActs, TypeParts } from '../typeParts'
import { addTake, whyNoTake } from './lines'

type Studio = ReturnType<typeof useStudio>

export const isJokes = (formatId: string | null | undefined) => formatId === JOKES_FORMAT.id
/** The project's page of jokes, as the list has it. */
export const jokesPage = ({ documents, activeProject }: Pick<Studio, 'documents' | 'activeProject'>) => documents.find((doc) => isJokes(doc.formatId) && doc.projectId === activeProject?.id)

/** The caret in the joke and not in its name: it is written as it is said, and named after or never. */
const WRITE = { start: 0, end: 0 }

/** The empty joke the page ends with, or a new one after the last. */
export async function newJoke(studio: Studio, goTo: TypeActs['goToSection']): Promise<void> {
  const { activeProject: project, activeDocument, changeDocument, createDocument, readDocument } = studio
  if (!project) return
  const page = jokesPage(studio)
  if (!page) {
    let made: { id: string; sections: readonly { id: string }[] } | undefined
    await createDocument(JOKES_FORMAT.id, project.id, JOKES_FORMAT.label, (doc) => (made = doc))
    if (made?.sections[0]) goTo(made.id, made.sections[0].id, WRITE)
    return
  }
  const last = (activeDocument?.id === page.id ? activeDocument : await readDocument(page.id))?.sections.at(-1)
  if (last && !last.title.trim() && !last.body.trim()) return goTo(page.id, last.id, WRITE)
  const joke = { id: crypto.randomUUID(), title: '', body: '' }
  if (await changeDocument(page.id, (doc) => insertSectionAt(doc, joke, doc.sections.length))) goTo(page.id, joke.id, WRITE)
}

/** A set in the project, open with its name being typed. */
async function newSet({ activeProject: project, createDocument }: Studio, acts: TypeActs): Promise<void> {
  if (!project) return
  let made: string | undefined
  await createDocument(SET_FORMAT.id, project.id, 'Untitled set', (doc) => {
    made = doc.id
    return doc
  })
  if (made !== undefined) acts.nameDocument(made)
}

export const commands: NonNullable<TypeParts['commands']> = (acts, studio) => [
  { id: 'type.new.joke', needs: 'edit', label: 'New joke', menu: ['File'], group: 'new', run: () => void newJoke(studio(), acts.goToSection) },
  { id: 'type.new.set', needs: 'edit', label: 'New set', menu: ['File'], group: 'new', run: () => void newSet(studio(), acts) },
  {
    id: 'type.keep.take',
    needs: 'edit',
    label: 'Add take of the selection',
    menu: ['Insert'],
    group: 'alternates',
    visible: () => isJokes(studio().activeFormat?.id),
    enabled: () => whyNoTake(acts) === null,
    whyDisabled: () => whyNoTake(acts) ?? '',
    run: () => addTake(acts),
  },
]
