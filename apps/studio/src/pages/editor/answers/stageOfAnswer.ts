/**
 * AN ANSWER TO A POST MOVES ITS STAGE (ADR 0258 point 15): a yes to the stage its Format says is a yes's, a
 * change asked for to the one that is that (`Format.stages.answer`), once, with the answer itself.
 *
 * WHAT IT DOES NOT MOVE. A post that is out stays out: what a client says of it then is kept on it, a change
 * as an open comment, and the notice says that it is published. One that waits (On hold) goes on waiting,
 * since a yes to its words is no answer to why it was held, and a yes would put it on the sheet somebody
 * posts from. One further along than Approved is approved already.
 *
 * WHO MOVES IT. Whoever may change the stage moves it with their own answer, in one act and one Undo
 * (`answering.ts`). A commenter may not, so theirs waits (`RangeComment.awaitsStage`) for the studio of
 * somebody who may (`givenHere.ts`), and a link's for the studio that sent it (`bringHome.ts`).
 */
import { isolateAuto, updateSection, writtenSections, isUnasked, type Format, type RangeComment, type StudioDocument } from '@katib/core'
import { sameWords, type Verdict } from '@katib/core/answers'
import { chosenStage, stageOf } from '@katib/core/episodes'
import { withPicturesSeen } from '@katib/core/pictures'
import { setPostStage } from '@katib/core/posts'
import { formatFor } from '@katib/packs'
import { answeredAt } from './answeredAt'

/** What came of one answer, for the notice. */
export interface Moved {
  title: string
  word: string
  said: Verdict['said']
  /** Why the stage is where it was. */
  stays?: 'out' | 'held'
  /** It was a yes to other words than these. */
  changed: boolean
}

type Stages = NonNullable<Format['stages']>
/** The stages of a document an answer moves; null where it has none. */
export const stagesMoved = ({ formatId }: Pick<StudioDocument, 'formatId'>): Stages | null => {
  const stages = formatFor(formatId)?.stages
  return stages?.some(({ answer }) => answer) ? stages : null
}

/** The document at the stage its last answer on the page whole gives it, when that answer is one of
 *  `came`; and what to say of it. Null for one whose stages no answer moves. */
export function withStageOfAnswer(doc: StudioDocument, came: ReadonlySet<string>): { doc: StudioDocument; moved: Moved } | null {
  const stages = stagesMoved(doc)
  const last = (doc.comments ?? []).filter(({ verdict, material }) => verdict?.whole && !material).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).at(-1)
  if (!stages || !last || !came.has(last.id)) return null
  const { said } = last.verdict!
  const { out, held, rests } = chosenStage(doc, stages)
  const to = stages.find(({ answer }) => answer === said)
  const stands = out || held || (said === 'approved' && rests) || !to
  const next = stands ? doc : setPostStage(doc, to.id, stages)
  return {
    doc: next,
    moved: {
      title: doc.title.trim() || 'Untitled',
      word: formatFor(doc.formatId)?.word ?? 'page',
      said,
      ...(out ? { stays: 'out' as const } : held ? { stays: 'held' as const } : {}),
      changed: said === 'approved' && !out && !held && stageOf(next, stages) !== chosenStage(next, stages),
    },
  }
}

/** The document with the words and the pictures this answer was given to, for a version of it: a part gone since is left out,
 *  and one written since is empty there. */
export function asAnswered(doc: StudioDocument, verdict: Verdict): StudioDocument {
  const format = formatFor(doc.formatId)
  const { covers } = verdict
  const words = writtenSections(doc).reduce((held, part) => {
    if (isUnasked(format, part)) return held
    const was = covers.find(({ id }) => id === part.id)
    return was && sameWords(was, part) ? held : updateSection(held, part.id, { body: was?.body ?? '' })
  }, doc)
  return withPicturesSeen(words, verdict)
}

/** That version, by who gave the answer and when. Its id is the answer's, so it is one version however many
 *  studios keep it. */
export function keepAnswered(keepVersion: (doc: StudioDocument, label: string, id: string) => void, doc: StudioDocument, answer: RangeComment | undefined): void {
  if (answer?.verdict) keepVersion(asAnswered(doc, answer.verdict), `${answer.verdict.said === 'approved' ? 'Approved' : 'Change requested'} by ${answer.author?.name ?? ''}, ${answeredAt(answer.createdAt)}`, `answer-${answer.id}`)
}

const several = (count: number, word: string) => `${count} ${word}s`
/** What the notice says of them: one by its name, several by how many. */
export function movedSaid(moved: readonly Moved[]): string[] {
  const of = (said: Moved['said']) => moved.filter((one) => one.said === said)
  const named = ({ title }: Moved) => `“${isolateAuto(title)}”`
  const [yes, asked] = [of('approved'), of('change')]
  const alone = moved.length === 1
  const tell = (count: number, one: string, many: string) => (count === 0 ? [] : [alone ? one : `${count} ${count === 1 ? 'is' : 'are'} ${many}`])
  return [
    ...(yes.length === 1 ? [`${named(yes[0]!)} is approved.`] : yes.length > 1 ? [`${several(yes.length, yes[0]!.word)} are approved.`] : []),
    ...(asked.length === 1 ? [`A change is requested on ${named(asked[0]!)}.`] : asked.length > 1 ? [`Changes are requested on ${several(asked.length, asked[0]!.word)}.`] : []),
    ...tell(moved.filter(({ stays }) => stays === 'held').length, 'It is on hold still.', 'on hold still.'),
    ...tell(moved.filter(({ stays }) => stays === 'out').length, 'It is published already.', 'published already.'),
    ...(yes.some(({ changed }) => changed) ? [yes.length === 1 ? 'It has changed since.' : `${yes.filter(({ changed }) => changed).length} have changed since.`] : []),
  ]
}
