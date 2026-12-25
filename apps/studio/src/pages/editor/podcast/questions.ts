/**
 * THE SHOW'S QUESTIONS IN AN EPISODE (ADR 0238 P-2a): one put in from the page of themes, and one
 * written here kept there. The pane (`QuestionsBeside.tsx`), its drag and the menus' rows are all
 * these acts.
 *
 * Putting one in is one step of Undo, its words and the record of where they came from together.
 * Keeping one changes the page of themes, which is not open and is saved at once, as every change to
 * a document that is not open is.
 *
 * Precedent: `reference/patterns/a-question-bank.md`.
 */
import { isolateAuto, type StudioDocument } from '@katib/core'
import { askedAsWritten, askQuestion, asksIn, keepQuestions, placeForQuestion, questionsAt, type Question, type QuestionPlace } from '@katib/core/askedQuestions'
import { formatFor } from '@katib/packs'
import { PODCAST_QUESTIONS_FORMAT } from '@katib/packs/podcast'
import { errorNotice, infoNotice } from '@/features/session/notice'
import type { StudioValue } from '@/features/session/StudioProvider'
import type { TypeActs } from '../typeParts'
import { inShow } from './startEpisode'

/** The pane's id (`TypeActs.pane`). */
export const QUESTIONS = 'questions'

/** The show's page of themes, as the list of documents knows it. */
export const questionsPage = (work: Pick<StudioValue, 'activeProject' | 'documents'>) => inShow(work).find(({ formatId }) => formatId === PODCAST_QUESTIONS_FORMAT.id)

/** Put one of the show's questions into the open episode, at a place or where the caret is. */
export function putIn(studio: Pick<StudioValue, 'applyDocumentOperation'>, acts: TypeActs, question: Pick<Question, 'words' | 'under'>, place?: QuestionPlace): void {
  const caret = acts.caret()
  let landed: { sectionId: string; start: number; end: number } | null = null
  studio.applyDocumentOperation((doc) => {
    const at = place ?? placeForQuestion(doc, formatFor(doc.formatId), caret)
    const put = at && askQuestion(doc, question, at, crypto.randomUUID())
    if (!put) return doc
    landed = { sectionId: at.sectionId, start: put.start, end: put.end }
    return put.doc
  })
  if (landed) acts.landed((landed as { sectionId: string }).sectionId, landed)
}

/** The questions of the open episode the selection touches, or the one the caret is in. */
function questionsHere(doc: StudioDocument | null, acts: TypeActs): { sectionId: string; questions: Question[] } | null {
  const caret = acts.caret()
  const at = acts.selection() ?? (caret && caret.position !== null ? { sectionId: caret.sectionId, start: caret.position, end: caret.position } : null)
  const section = doc?.sections.find(({ id }) => id === at?.sectionId)
  if (!doc || !at || !section || !asksIn(section, formatFor(doc.formatId))) return null
  return { sectionId: section.id, questions: questionsAt(section.body, at.start, at.end) }
}

/** Keep the questions here in the show's, under a theme it has or a new one. */
export async function keepHere(studio: StudioValue, acts: TypeActs, theme: { id: string; title: string } | null): Promise<void> {
  const page = questionsPage(studio)
  const here = questionsHere(studio.activeDocument, acts)
  if (!page || !here || here.questions.length === 0) return
  const { sectionId, questions } = here
  const done = await studio.changeDocument(page.id, (doc) => {
    if (theme) return keepQuestions(doc, theme.id, questions)
    // The page starts with an empty part: a new theme is that one, or the next.
    const empty = doc.sections.find(({ title, body }) => !title.trim() && !body.trim())
    const id = empty?.id ?? crypto.randomUUID()
    return keepQuestions(empty ? doc : { ...doc, sections: [...doc.sections, { id, title: '', body: '' }] }, id, questions)
  })
  if (!done) return studio.showNotice(errorNotice('Sorry, that could not be added.'))
  // Not a step of Undo: nothing on this page changes, and the page that did is not this one.
  studio.applyDocumentOperation((doc) => askedAsWritten(doc, sectionId, questions, () => crypto.randomUUID()), { record: false })
  studio.showNotice(infoNotice(`Added to ${isolateAuto(theme?.title.trim() || 'Questions')}.`))
}
