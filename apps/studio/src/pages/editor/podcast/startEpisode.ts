/**
 * STARTING AN EPISODE (ADR 0238 P-1d): from nothing, or from an idea. It opens with what every
 * episode has already on the page (`core/episodeBirth.ts`), and the caret in the first part the
 * writer has to name. No document in the studio is unmade by Undo: Move to trash takes it away,
 * and the idea it came from is then unused again.
 *
 * The button in the table, the idea's row and the menus' rows are all these three acts.
 */
import { insertSectionAt, projectIdOf, type StudioDocument } from '@katib/core'
import { startEpisode } from '@katib/core/episodeBirth'
import { formatFor } from '@katib/packs'
import { EPISODE_FORMAT_IDS, PODCAST_IDEAS_FORMAT, PODCAST_TEMPLATE_FORMAT } from '@katib/packs/podcast'
import type { StudioValue } from '@/features/session/StudioProvider'
import type { MenuBarItem } from '../MenuBar'
import type { TypeActs } from '../typeParts'

type GoTo = TypeActs['goToSection']
type Work = Pick<StudioValue, 'activeProject' | 'activeDocument' | 'documents' | 'readDocument' | 'createDocument' | 'versions' | 'changeDocument' | 'openDocument' | 'readBackup' | 'liveSaveState' | 'dirty' | 'unsaved' | 'save'>

export const isIdeas = (formatId: string | null | undefined) => formatId === PODCAST_IDEAS_FORMAT.id
export const isTemplate = (formatId: string | null | undefined) => formatId === PODCAST_TEMPLATE_FORMAT.id

/** The Formats an episode is written in, in the order the studio offers them. */
export const EPISODE_FORMATS = EPISODE_FORMAT_IDS.map((id) => ({ id, label: formatFor(id).label }))

/** The show's own documents, as the list of documents knows them. */
export const inShow = ({ activeProject, documents }: Pick<Work, 'activeProject' | 'documents'>) => documents.filter((doc) => projectIdOf(doc) === activeProject?.id)

/** What every episode of the show has. */
export const templateOf = (work: Pick<Work, 'activeProject' | 'documents'>) => inShow(work).find(({ formatId }) => isTemplate(formatId))

/** The episode an idea became, while the show has it. */
export const episodeOfIdea = (work: Pick<Work, 'activeProject' | 'documents'>, ideaId: string) => inShow(work).find((doc) => doc.fromIdea === ideaId)

const readerOf =
  ({ activeDocument, readDocument }: Work) =>
  async ({ id }: { id: string }) =>
    id === activeDocument?.id ? activeDocument : await readDocument(id)

/** Saves by the writer's press, as Save does. False where one of the pages `ids` was not saved,
 *  which Save has told already. */
async function savedByPress({ readDocument, save }: Pick<Work, 'readDocument' | 'save'>, ...ids: string[]): Promise<boolean> {
  const saved = () => Promise.all(ids.map(async (id) => (await readDocument(id))?.updatedAt))
  const before = await saved()
  await save()
  return (await saved()).every((time, i) => time !== before[i])
}

/** The template with every word typed in it. Words an earlier session left in it are saved first,
 *  by the same Save (ADR 0238 point 10), with the page open, so a Save that fails leaves the writer
 *  where they are. False where it was not saved. */
async function templateNow(work: Work, id: string): Promise<StudioDocument | undefined | false> {
  const { activeDocument, changeDocument, openDocument, readBackup, readDocument } = work
  const stored = await readDocument(id)
  const left = readBackup(id)
  if (!left || !stored || left.backedUpAt <= stored.updatedAt) return stored
  if (activeDocument?.id !== id) await openDocument(id)
  if (!(await changeDocument(id, () => left.doc))) return false
  return (await savedByPress(work, id)) && readDocument(id)
}

/** A new episode; `ideaId` is a part of the document that is open. */
export async function newEpisode(work: Work, goTo: GoTo, formatId: string, ideaId?: string): Promise<void> {
  const { activeProject: project, activeDocument, createDocument, versions } = work
  if (!project) return
  const read = readerOf(work)
  const ours = inShow(work)
  const standing = templateOf(work)
  // A shared project saves as it changes, so nothing waits there.
  const own = work.liveSaveState === null
  // The episode names its idea and holds what the template has, so where either waits for Save the
  // press that starts it saves it.
  const waiting = own ? [ideaId && activeDocument?.id, standing?.id].filter((id) => id !== undefined && id !== '' && work.unsaved.has(id)) : []
  if (waiting.length > 0 && !(await savedByPress(work, ...(waiting as string[])))) return
  const template = standing && (own ? await templateNow(work, standing.id) : await read(standing))
  if (template === false) return
  let started: StudioDocument | undefined
  await createDocument(formatId, project.id, undefined, async (made) => {
    const episodes = await Promise.all(ours.filter((doc) => formatFor(doc.formatId).stages).map(read))
    started = startEpisode({
      made,
      format: formatFor(formatId),
      template,
      templateVersion: template && versions(template.id)[0],
      idea: ideaId && activeDocument ? { document: activeDocument, sectionId: ideaId } : undefined,
      episodes: episodes.filter((episode) => episode !== undefined),
      now: made.createdAt,
      mintId: () => crypto.randomUUID(),
    })
    return started
  })
  const first = started?.sections.find(({ title }) => !title.trim()) ?? started?.sections[0]
  if (started && first) goTo(started.id, first.id)
}

/** The first episode of a show, made with the show itself: with what its template says, as every one after it. */
export const bornWith = (made: StudioDocument, others: readonly StudioDocument[]): StudioDocument =>
  startEpisode({ made, format: formatFor(made.formatId), template: others.find(({ formatId }) => isTemplate(formatId)), templateVersion: undefined, idea: undefined, episodes: [], now: made.createdAt, mintId: () => crypto.randomUUID() })

/** An idea to write: the empty one Ideas ends with, or a new one after the last. */
export async function newIdea(work: Work, goTo: GoTo): Promise<void> {
  const { activeProject: project, changeDocument, createDocument } = work
  if (!project) return
  const page = inShow(work).find((doc) => isIdeas(doc.formatId))
  if (!page) {
    let made: StudioDocument | undefined
    await createDocument(PODCAST_IDEAS_FORMAT.id, project.id, PODCAST_IDEAS_FORMAT.label, (doc) => (made = doc))
    if (made?.sections[0]) goTo(made.id, made.sections[0].id)
    return
  }
  const last = (await readerOf(work)(page))?.sections.at(-1)
  if (last && !last.title.trim() && !last.body.trim()) return goTo(page.id, last.id)
  const idea = { id: crypto.randomUUID(), title: '', body: '' }
  if (await changeDocument(page.id, (doc) => insertSectionAt(doc, idea, doc.sections.length))) goTo(page.id, idea.id)
}

/** The three rows under New episode and Start episode. */
export const formatRows = (run: (formatId: string) => void): MenuBarItem[] =>
  EPISODE_FORMATS.map(({ id, label }) => ({ kind: 'action', id, label, run: () => run(id) }))
