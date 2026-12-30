/**
 * WHAT A PROJECT STARTS WITH (ADR 0023): the documents its type declares, made and filed by the same
 * route as `File ▸ Add document`, and the one you land in opened last, so the writer ends up in it with
 * no extra click and none of the others passes over the screen.
 *
 * A PROJECT THAT WAS NOT A PIECE YET BECOMES ONE (ADR 0261, `PieceFrom`): Write from it gives the count's
 * own project a type, and the type's documents come to stand beside the count. No second project is made.
 * The project takes the new kind's name only while it still has its old kind's: a name somebody chose
 * stays. A page of the Notebook that asks for a project of its own is the first page of a new one
 * (ADR 0262): the type's documents are all made, and stand after it.
 *
 * THE CAMPAIGN'S TUTORIAL is no type (`TUTORIALS`): it is a Campaign performed whole, and kept only when it is
 * whole (`campaignTutorial.ts`).
 *
 * THE VIDEO'S TUTORIAL alone then performs every feature on its one seeded Script (ADR 0034 addendum 4, owner
 * ruling), the worked-example half a `ProjectTypeSeedContent` cannot carry, by running the studio's own
 * action closures over it (`tutorialSeed.ts`).
 *
 * Fetched with the press that makes a project, never at the start (ADR 0129); `StudioProvider` holds the
 * project's record and hands in the acts.
 */
import {
  projectIsNamed,
  projectTypeIdOf,
  withProjectLanguages,
  withProjectType,
  wordInLanguage,
  type DocumentRepository,
  type DocumentSeedContent,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { CAMPAIGN_TUTORIAL, landingSeed, projectLanguageChoiceById, projectTypeFor, TUTORIAL_PROJECT_TYPE, type ProjectType, type ProjectTypeDocumentSeed } from '@katib/packs'
import type { Dispatch, SetStateAction } from 'react'
import type { StudioStorage } from '@/shared/persistence/studioStorage'
import { errorNotice, progressNotice, type Notice } from './notice'
import type { DocumentShape, StudioValue } from './StudioProvider'
import type { performTutorial } from './tutorialSeed'

/** What the piece in it opens with, in a project the writer already has or in the new one. */
export interface PieceFrom {
  projectId?: string
  /** What the page is, where it is one more than its type starts with. */
  formatId?: string
  /** The document it opens in, as it is born, beside the others of its type that were just made. */
  shape: (made: StudioDocument, others: readonly StudioDocument[]) => StudioDocument | Promise<StudioDocument>
}

type Make = (formatId: string, projectId: string, title?: string, content?: DocumentSeedContent) => Promise<StudioDocument>
type Tutorial = Parameters<typeof performTutorial>[2]

interface StartSeams extends Pick<Tutorial, 'promoteShort' | 'newFromScript' | 'clearBackup' | 'openDocument'> {
  languageId: string | undefined
  from: PieceFrom | undefined
  projects: () => readonly Project[]
  writeProject: (project: Project) => void
  makeDocument: Make
  repository: DocumentRepository
  /** The document you write first, made and opened. */
  createDocument: (formatId: string, projectId: string, title?: string, shape?: DocumentShape, content?: DocumentSeedContent) => Promise<void>
  /** It is the project that opens, and not only this document. */
  opensProject: (documentId?: string) => void
  tutorial: () => StudioValue | null
  active: () => StudioDocument | null
  resetHistory: () => void
  markDirty: (dirty: boolean) => void
  setLastSavedAt: (at: string) => void
  setNotice: Dispatch<SetStateAction<Notice | null>>
  projectsAgain: () => Promise<void>
}

export interface StartProject extends StartSeams {
  typeId: string
  /** A project of this name and type, and its id. */
  createProject: (title: string | undefined, typeId: string, languageId: string | undefined) => Promise<string | null | undefined>
  /** A new project holds what it starts with. */
  started: (projectId: string) => void
  /** Where the library is kept, and the two lists of it read again. */
  library: { projects: ProjectRepository; store: StudioStorage; again: () => Promise<unknown> }
}

/** The project as one of this type, in this language. */
function asType(project: Project, type: ProjectType, languageId: string | undefined): Project {
  const typed = withProjectType(project, type.id)
  const language = languageId ? projectLanguageChoiceById(languageId) : undefined
  const spoken = language ? withProjectLanguages(typed, language.codes) : typed
  return !projectIsNamed(project) && project.title === projectTypeFor(projectTypeIdOf(project)).label ? { ...spoken, title: type.label } : spoken
}

/** A wait shorter than this shows nothing, as a Word file's does (`exportScript.ts`). */
const SHOWN_AFTER_MS = 300

async function openCampaignTutorial({ repository, library: { projects, store, again }, started, opensProject, openDocument, setNotice }: StartProject): Promise<void> {
  const making = progressNotice('Making the tutorial project…')
  const waiting = window.setTimeout(() => setNotice(making), SHOWN_AFTER_MS)
  try {
    const { makeCampaignTutorial } = await import('./campaignTutorial')
    const { projectId, documentId } = await makeCampaignTutorial(repository, projects, store, new Date().toISOString())
    await again()
    started(projectId)
    opensProject(documentId)
    await openDocument(documentId)
    window.clearTimeout(waiting)
    setNotice((current) => (current === making ? null : current))
  } catch {
    window.clearTimeout(waiting)
    setNotice(errorNotice('Sorry, that project could not be created.'))
  }
}

export async function startProjectOfType(start: StartProject): Promise<void> {
  if (start.typeId === CAMPAIGN_TUTORIAL) return openCampaignTutorial(start)
  const { typeId, createProject, started, library: _library, ...seams } = start
  const type = projectTypeFor(typeId)
  // A type that seeds documents names the project after the production ("Long video"); a type
  // that seeds nothing keeps the plain "Untitled project" the library's own + affordance uses,
  // so both routes read the same in the list.
  const projectId = seams.from?.projectId ?? (await createProject(type.documents.length > 0 ? type.label : undefined, type.id, seams.languageId))
  if (!projectId) return
  try {
    await seed(seams, type, projectId)
  } finally {
    if (!seams.from?.projectId) started(projectId)
  }
}

async function seed(seams: StartSeams, type: ProjectType, projectId: string): Promise<void> {
  const { languageId, from, makeDocument, createDocument } = seams
  const held = () => seams.projects().find(({ id }) => id === projectId)
  const project = from?.projectId && held()
  if (project) seams.writeProject(asType(project, type, languageId))
  const seeds = type.documents
  const landing = landingSeed(type)
  if (!landing) return
  // Each seed is named in the project's language where the pack gives the word («النص»
  // for "Script", ADR 0243 §2); its parts follow the same language in `createDocument`.
  const language = (languageId ? projectLanguageChoiceById(languageId) : undefined)?.language ?? null
  const seedTitle = (seed: ProjectTypeDocumentSeed) => wordInLanguage({ label: seed.title, labels: seed.titleLabels }, language)
  // A seed either carries its content or fetches it (ADR 0196). The tutorial's is the
  // only one large enough to be worth fetching, and nobody who never opens Help pays
  // for it.
  const seedContent = async (seed: ProjectTypeDocumentSeed) => seed.content ?? (await seed.loadContent?.())
  // A piece that starts from something found opens where its words are written, which for some
  // types is a document of its own beside the ones every project of the type starts with.
  const piece = from && (from.formatId ?? type.pieceFormatId)
  const others: StudioDocument[] = []
  for (const seed of seeds) {
    if (seed === landing && !piece) continue
    others.push(await makeDocument(seed.formatId, projectId, seedTitle(seed), await seedContent(seed)))
  }
  if (from) {
    const made = others.map(({ id }) => id)
    await createDocument(piece ?? landing.formatId, projectId, piece ? undefined : seedTitle(landing), async (page) => {
      const shaped = await from.shape(page, others)
      if (from.formatId) made.unshift(shaped.id)
      else made.push(shaped.id)
      return shaped
    })
    // The piece's own documents stand before what it was made from.
    await seams.projectsAgain()
    const now = held()
    if (now?.documentIds) seams.writeProject({ ...now, documentIds: [...made.filter((id) => now.documentIds.includes(id)), ...now.documentIds.filter((id) => !made.includes(id))] })
    return
  }
  seams.opensProject()
  await createDocument(landing.formatId, projectId, seedTitle(landing), undefined, await seedContent(landing))

  // The worked example, performed at birth on the now-open Script — then its
  // multi-format siblings (a promoted Short, a derived Newsletter), so Deliverables
  // and Packaging show real per-format differences (ADR 0034 addendum 4).
  const tutorial = type.id === TUTORIAL_PROJECT_TYPE.id && seams.tutorial()
  if (!tutorial) return
  // The routine that performs every mark on the seeded Script — the tutorial's
  // other half, and only ever run here (ADR 0196).
  await (await import('./tutorialSeed')).performTutorial(tutorial, seams.active, {
    // Save the fully-acted Script before deriving anything from it: history reset and saved, so
    // the writer's first ⌘Z does nothing, exactly as a fresh document is left.
    saved: async (script) => {
      seams.resetHistory()
      seams.markDirty(false)
      await seams.repository.save(script)
      seams.setLastSavedAt(script.updatedAt)
      await seams.projectsAgain()
    },
    promoteShort: seams.promoteShort,
    newFromScript: seams.newFromScript,
    clearBackup: seams.clearBackup,
    openDocument: seams.openDocument,
  })
  seams.setNotice(null)
}
