/**
 * WHAT READERS SAID ON A LINK OF SEVERAL PAGES, onto the documents they said it of (ADR 0259 point 3,
 * ADR 0235 L-3): each answer and each comment as one of the document's own, once. The ids come from
 * the server's, so what two devices bring is there once.
 *
 * A post is moved to the stage its answer gives it in the same change, and has a version of the words that
 * were answered (`stageOfAnswer.ts`).
 *
 * In a project of the writer's own the open document waits for Save (ADR 0011), so what it has been given
 * is not counted as home until it is seen there saved: a page closed without saving does not lose a
 * client's yes.
 */
import type { StudioDocument } from '@katib/core'
import { pageAnswersOntoDocument } from '@katib/core/answers'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { pageCommentId, pageCommentsOntoDocument } from '@katib/core/pageComments'
import type { KeyValueStore } from '@/shared/persistence/studioStorage'
import { factsOf } from '@katib/core/projectFacts'
import { changePageOrFact } from '../facts/changePageOrFact'
import { readPageAnswers, readPageComments } from '../publish/pagesClient'
import { allSentPages, replaceSentPage, type SentPage } from '../publish/sentPages'
import type { TypeParts } from '../typeParts'
import type { Studio } from './answering'
import { keepAnswered, movedSaid, withStageOfAnswer, type Moved } from './stageOfAnswer'

export interface BroughtHome {
  row: SentPage
  comments: number
  /** The answers whose document has no stage to move, and the documents that have. */
  answers: number
  moved: readonly Moved[]
}
type Came = Pick<BroughtHome, 'answers' | 'comments' | 'moved'>

/** One link's; null when the server did not answer. */
export async function bringHome(row: SentPage, studio: Pick<Studio, 'activeProject' | 'changeProject' | 'changeDocument' | 'activeDocument' | 'liveRole' | 'unsaved' | 'keepVersion' | 'readDocument'>): Promise<BroughtHome | null> {
  const asks = row.asks ?? []
  const [answers, comments] = await Promise.all([readPageAnswers(row.id, row.ownerKey), readPageComments(row.id, row.ownerKey)])
  if (!answers || !comments) return null
  const home = new Set([...row.broughtCommentIds, ...(row.broughtAnswerIds ?? [])])
  const newAnswers = answers.filter(({ id }) => !home.has(id))
  const newComments = comments.filter(({ id }) => !home.has(id))
  const landed = new Set<string>()
  const count = { answers: 0, comments: 0, moved: [] as Moved[] }
  const origin = { id: row.id, forWhom: row.forWhom }
  if (newAnswers.length + newComments.length > 0)
    // A creator's own page is told and not asked, and can be commented on.
    for (const documentId of new Set([...asks.map((ask) => ask.documentId), ...(row.posts?.creator ? [row.posts.creator.id] : [])])) {
      const marks = new Set(asks.filter((ask) => ask.documentId === documentId).map(({ on }) => on))
      // Only a comment does not say which document it is on.
      if (newComments.length === 0 && !newAnswers.some(({ on }) => marks.has(on))) continue
      const there: string[] = []
      const came: string[] = []
      const made: { moved?: Moved; now?: StudioDocument } = {}
      const done = await changePageOrFact(studio, documentId, (doc) => {
        const next = pageCommentsOntoDocument(pageAnswersOntoDocument(doc, origin, asks, newAnswers), origin, newComments).document
        const had = new Set(doc.comments?.map(({ id }) => id))
        const has = new Set(next.comments?.map(({ id }) => id))
        there.length = came.length = 0
        for (const { id } of [...newAnswers, ...newComments]) {
          const kept = pageCommentId(row.id, id)
          if (had.has(kept)) there.push(id)
          else if (has.has(kept)) came.push(id)
        }
        const staged = withStageOfAnswer(next, new Set(came.map((id) => pageCommentId(row.id, id))))
        // A page left open with words of its own takes the change a second time: the first is told.
        made.moved ??= staged?.moved
        made.now ??= staged?.doc
        return staged?.doc ?? next
      })
      if (!done) continue
      const own = studio.liveRole === null && studio.activeDocument?.id === documentId
      if (!own || !studio.unsaved.has(documentId)) for (const id of there) landed.add(id)
      if (!own) for (const id of came) landed.add(id)
      const answered = newAnswers.filter(({ id }) => came.includes(id))
      if (made.moved) count.moved.push(made.moved)
      else count.answers += answered.length
      const last = answered.at(-1)
      if (made.now && last && !own) {
        const doc = studio.activeDocument?.id === documentId ? made.now : ((await studio.readDocument(documentId).catch(() => undefined)) ?? made.now)
        keepAnswered(studio.keepVersion, doc, made.now.comments?.find(({ id }) => id === pageCommentId(row.id, last.id)))
      }
      count.comments += newComments.filter(({ id }) => came.includes(id)).length
    }
  const known = (ids: readonly string[], list: readonly { id: string }[]) => [...new Set([...ids, ...list.flatMap(({ id }) => (landed.has(id) ? [id] : []))])]
  return {
    row: {
      ...row,
      broughtCommentIds: known(row.broughtCommentIds, newComments),
      broughtAnswerIds: known(row.broughtAnswerIds ?? [], newAnswers),
      answerCount: answers.length,
    },
    ...count,
  }
}

/** The notice that they came. */
export const saidHome = ({ answers, comments, moved }: Came): string | null => {
  const said = [
    ...(answers > 0 ? [answers === 1 ? '1 new answer' : `${answers} new answers`] : []),
    ...(comments > 0 ? [comments === 1 ? '1 new comment' : `${comments} new comments`] : []),
  ]
  return [...movedSaid(moved), ...(said.length > 0 ? [`${said.join(' and ')}.`] : [])].join(' ') || null
}

/** What came of several links, as one. */
export const together = (all: readonly Came[]): Came => ({
  answers: all.reduce((sum, { answers }) => sum + answers, 0),
  comments: all.reduce((sum, { comments }) => sum + comments, 0),
  moved: all.flatMap(({ moved }) => moved),
})

/** Every link of the open project's that something can come back of; the notice to give, or null. `sends` is
 *  the type's own kind of page, whose answers it reads itself. */
export async function bringProjectHome(store: KeyValueStore, studio: () => Studio, sends?: TypeParts['sends']): Promise<string | null> {
  const { documents, activeDocument, activeProject } = studio()
  if (!activeDocument || !activeProject) return null
  const mine = new Set([activeDocument.id, ...activeProject.documentIds, ...documents.filter(({ projectId }) => projectId === activeProject.id).map(({ id }) => id), ...factsOf(activeProject).map(({ id }) => id)])
  const came: BroughtHome[] = []
  const said: string[] = []
  for (const row of allSentPages(store)) {
    // Gone from the server by then, and so nothing more to ask it.
    if (Date.parse(row.expiresAt) + HANDOFF_PAGE_LIMITS.keepAfterEndDays * 86_400_000 < Date.now()) continue
    if (row.sheet) {
      const own = row.sheet.projectId === activeProject.id ? await sends?.find(({ home }) => home)?.home!(row, studio) : null
      if (own) replaceSentPage(store, own.row)
      if (own?.said) said.push(own.said)
      continue
    }
    if (!row.asks?.some(({ documentId }) => mine.has(documentId)) && !mine.has(row.posts?.creator?.id ?? '')) continue
    const brought = await bringHome(row, studio())
    if (!brought) continue
    came.push(brought)
    replaceSentPage(store, brought.row)
  }
  return [saidHome(together(came)), ...said].filter(Boolean).join(' ') || null
}
