/**
 * AN ANSWER A COMMENTER GAVE IN THE PROJECT, onto the stage of the page it answered (ADR 0258 point 15):
 * once, by the code and the rules an answer by link has (`stageOfAnswer.ts`), with a version of the words.
 *
 * It waits on its comment until a studio that may change the stage opens the project or has it open. That
 * studio moves the stage and takes the mark away in one change, so another finds it done; two that do it in
 * the same moment write the same stage and keep the same version. It is no step of the writer's own Undo.
 */
import { projectIdOf, type StudioDocument } from '@katib/core'
import type { Studio } from './answering'
import { keepAnswered, movedSaid, stagesMoved, withStageOfAnswer, type Moved } from './stageOfAnswer'

async function take(documentId: string, studio: () => Studio): Promise<Moved | null> {
  const { activeDocument, applyDocumentOperation, changeDocument, keepVersion, readDocument } = studio()
  const open = activeDocument?.id === documentId
  const read = open ? activeDocument : await readDocument(documentId)
  const waits = (doc: StudioDocument) => doc.comments?.filter(({ awaitsStage }) => awaitsStage) ?? []
  if (!read || waits(read).length === 0) return null
  const made: { moved?: Moved; now?: StudioDocument; last?: string } = {}
  const change = (doc: StudioDocument): StudioDocument => {
    const came = new Set(waits(doc).map(({ id }) => id))
    if (came.size === 0) return doc
    const { doc: next, moved } = withStageOfAnswer(doc, came) ?? { doc }
    if (moved) {
      made.last = doc.comments!.filter(({ id }) => came.has(id)).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).at(-1)!.id
      made.moved = moved
      made.now = next
    }
    return { ...next, comments: next.comments!.map(({ awaitsStage: _done, ...comment }) => comment) }
  }
  if (open) applyDocumentOperation(change, { record: false })
  else if (!(await changeDocument(documentId, change))) return null
  if (made.now) keepAnswered(keepVersion, made.now, made.now.comments!.find(({ id }) => id === made.last))
  return made.moved ?? null
}

let turn: Promise<unknown> = Promise.resolve()
/** Those of the open project's pages, or of `ids` alone; the notice to give, or null. One at a time. */
export function takeAnswersGivenHere(studio: () => Studio, ids?: ReadonlySet<string>): Promise<string | null> {
  const run = async () => {
    const { documents, activeProject } = studio()
    const moved: Moved[] = []
    for (const doc of documents) {
      if (projectIdOf(doc) !== activeProject?.id || !stagesMoved(doc) || (ids && !ids.has(doc.id))) continue
      const one = await take(doc.id, studio).catch(() => null)
      if (one) moved.push(one)
    }
    return moved.length > 0 ? movedSaid(moved).join(' ') : null
  }
  const next = turn.then(run)
  turn = next.catch(() => {})
  return next
}
