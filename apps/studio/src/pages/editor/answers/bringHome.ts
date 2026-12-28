/**
 * WHAT READERS SAID ON A LINK OF SEVERAL PAGES, onto the documents they said it of (ADR 0259 point 3,
 * ADR 0235 L-3): each answer and each comment as one of the document's own, once. The ids come from
 * the server's, so what two devices bring is there once.
 *
 * In a project of the writer's own the open document waits for Save (ADR 0011), so what it has just
 * been given is not counted as home until it is seen there again: a page closed without saving does
 * not lose a client's yes.
 */
import { pageAnswersOntoDocument } from '@katib/core/answers'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { pageCommentId, pageCommentsOntoDocument } from '@katib/core/pageComments'
import type { KeyValueStore } from '@/shared/persistence/studioStorage'
import { readPageAnswers, readPageComments } from '../publish/pagesClient'
import { allSentPages, replaceSentPage, type SentPage } from '../publish/sentPages'
import type { TypeParts } from '../typeParts'
import type { Studio } from './answering'

export interface BroughtHome {
  row: SentPage
  comments: number
  answers: number
}

/** One link's; null when the server did not answer. */
export async function bringHome(row: SentPage, studio: Pick<Studio, 'changeDocument' | 'activeDocument' | 'liveRole'>): Promise<BroughtHome | null> {
  const asks = row.asks ?? []
  const [answers, comments] = await Promise.all([readPageAnswers(row.id, row.ownerKey), readPageComments(row.id, row.ownerKey)])
  if (!answers || !comments) return null
  const home = new Set([...row.broughtCommentIds, ...(row.broughtAnswerIds ?? [])])
  const newAnswers = answers.filter(({ id }) => !home.has(id))
  const newComments = comments.filter(({ id }) => !home.has(id))
  const landed = new Set<string>()
  const count = { answers: 0, comments: 0 }
  const origin = { id: row.id, forWhom: row.forWhom }
  if (newAnswers.length + newComments.length > 0)
    for (const documentId of new Set(asks.map((ask) => ask.documentId))) {
      const there: string[] = []
      const came: string[] = []
      const done = await studio.changeDocument(documentId, (doc) => {
        const next = pageCommentsOntoDocument(pageAnswersOntoDocument(doc, origin, asks, newAnswers), origin, newComments).document
        const had = new Set(doc.comments?.map(({ id }) => id))
        const has = new Set(next.comments?.map(({ id }) => id))
        there.length = came.length = 0
        for (const { id } of [...newAnswers, ...newComments]) {
          const kept = pageCommentId(row.id, id)
          if (had.has(kept)) there.push(id)
          else if (has.has(kept)) came.push(id)
        }
        return next
      })
      if (!done) continue
      const unsaved = studio.liveRole === null && studio.activeDocument?.id === documentId
      for (const id of unsaved ? there : [...there, ...came]) landed.add(id)
      count.answers += newAnswers.filter(({ id }) => came.includes(id)).length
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
export const saidHome = ({ answers, comments }: Pick<BroughtHome, 'answers' | 'comments'>): string | null => {
  const said = [
    ...(answers > 0 ? [answers === 1 ? '1 new answer' : `${answers} new answers`] : []),
    ...(comments > 0 ? [comments === 1 ? '1 new comment' : `${comments} new comments`] : []),
  ]
  return said.length > 0 ? `${said.join(' and ')}.` : null
}

/** Every link of the open project's that something can come back of; the notice to give, or null. `sends` is
 *  the type's own kind of page, whose answers it reads itself. */
export async function bringProjectHome(store: KeyValueStore, studio: () => Studio, sends?: TypeParts['sends']): Promise<string | null> {
  const { documents, activeDocument, activeProject } = studio()
  if (!activeDocument || !activeProject) return null
  const mine = new Set([activeDocument.id, ...activeProject.documentIds, ...documents.filter(({ projectId }) => projectId === activeProject.id).map(({ id }) => id)])
  const total = { answers: 0, comments: 0 }
  const said: string[] = []
  for (const row of allSentPages(store)) {
    // Gone from the server by then, and so nothing more to ask it.
    if (Date.parse(row.expiresAt) + HANDOFF_PAGE_LIMITS.keepAfterEndDays * 86_400_000 < Date.now()) continue
    if (row.sheet) {
      const own = row.sheet.projectId === activeProject.id ? await sends?.home(row, studio) : null
      if (own) replaceSentPage(store, own.row)
      if (own?.said) said.push(own.said)
      continue
    }
    if (!row.asks?.some(({ documentId }) => mine.has(documentId))) continue
    const brought = await bringHome(row, studio())
    if (!brought) continue
    total.answers += brought.answers
    total.comments += brought.comments
    replaceSentPage(store, brought.row)
  }
  return [saidHome(total), ...said].filter(Boolean).join(' ') || null
}
