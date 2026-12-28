/**
 * PUBLISHED, SAID ON THE SHEET SOMEBODY POSTS FROM, ONTO THE CALENDAR (ADR 0258 point 14): the last press
 * of each post, once, as its stage, with a version of the post as it went out.
 *
 * WHICH OF TWO STANDS. A press says what happened on the platform, so Published stands over any stage the
 * writer set meanwhile, On hold among them, and the notice says that it was on hold. A post that is
 * Published already changes no more, whoever pressed. Published taken back gives the post the stage it had,
 * and only where the sheet made it Published.
 *
 * In a project of the writer's own the post that is open waits for Save (ADR 0011): its press is not
 * counted as home until it is seen saved, and what the writer does with the stage meanwhile stands.
 */
import { isolateAuto, projectIdOf, type StudioDocument } from '@katib/core'
import { chosenStage } from '@katib/core/episodes'
import { isPressed, type PageAnswer } from '@katib/core/handoffPage'
import { allOf, isToDo } from '@katib/core/postingSheet'
import { setPostStage } from '@katib/core/posts'
import { publishLanguageFor } from '@katib/packs'
import { POST_STAGES } from '@katib/packs/posts'
import { answeredAt, type Studio } from '../answers/answering'
import { readPageAnswers } from '../publish/pagesClient'
import type { SentPage } from '../publish/sentPages'
import { postingSheetOf } from './postingSheet'

const OUT = POST_STAGES.find(({ out }) => out)!.id

/** Presses put on an open page this session, which waits for Save. */
const given = new Set<string>()

interface Came {
  /** The post's name, or the account of a new bio (`bio`). */
  title: string
  bio?: boolean
  out: boolean
  held: boolean
  changed: boolean
}

const named = ({ title }: Came) => `“${isolateAuto(title)}”`
/** What the notice says: a post by its name, and several by how many. */
export function sheetSaid(came: readonly Came[]): string | null {
  const [posts, bios] = [came.filter((one) => !one.bio), came.filter((one) => one.bio)]
  const [out, back] = [posts.filter((one) => one.out), posts.filter((one) => !one.out)]
  const held = out.filter((one) => one.held).length
  const changed = out.filter((one) => one.changed).length
  const said = [
    ...(out.length === 1 ? [`${named(out[0]!)} is published.`] : out.length > 1 ? [`${out.length} posts are published.`] : []),
    ...(held > 0 ? [out.length === 1 ? 'It was on hold.' : `${held} ${held === 1 ? 'was' : 'were'} on hold.`] : []),
    ...(changed > 0 ? [out.length === 1 ? 'Its words have changed since.' : `The words of ${changed} have changed since.`] : []),
    ...(back.length === 1 ? [`${named(back[0]!)} is not published.`] : back.length > 1 ? [`${back.length} posts are not published.`] : []),
    ...[true, false].flatMap((done) => {
      const its = bios.filter((one) => one.out === done)
      return its.length === 0 ? [] : [its.length === 1 ? `The new ${isolateAuto(its[0]!.title)} bio is ${done ? '' : 'not '}done.` : `${its.length} new bios are ${done ? '' : 'not '}done.`]
    }),
  ]
  return said.length > 0 ? said.join(' ') : null
}

type Home = { row: SentPage; said: string | null } | null
const asking = new Map<string, Promise<Home>>()

/** One link's, read once at a time: whoever asks while it is being read has the same answer, and only the
 *  first says it. */
export function bringSheetHome(row: SentPage, studio: () => Studio): Promise<Home> {
  const under = asking.get(row.id)
  if (under) return under.then((home) => home && { ...home, said: null })
  const reading = bring(row, studio).finally(() => asking.delete(row.id))
  asking.set(row.id, reading)
  return reading
}

async function bring(row: SentPage, studio: () => Studio): Promise<Home> {
  const { sheet } = row
  if (!sheet) return { row, said: null }
  const answers = await readPageAnswers(row.id, row.ownerKey)
  if (!answers) return null
  const last = new Map<string, PageAnswer>()
  for (const answer of answers) if (isPressed(answer.said) && sheet.memory[answer.on]) last.set(answer.on, answer)
  const [memory, brought, was] = [{ ...sheet.memory }, { ...sheet.brought }, { ...sheet.was }]
  const came: Came[] = []
  let notYet: string | null = null
  for (const [on, answer] of last) {
    if (brought[on] === answer.id) continue
    // A new bio is on no page as done: that stays with the link.
    if (isToDo(on)) {
      const { out: was, ...said } = memory[on]!
      const done = answer.said === 'published'
      if (done !== (was !== undefined)) came.push({ title: (JSON.parse(said.named) as string[])[1]!, bio: true, out: done, held: false, changed: false })
      memory[on] = done ? { ...said, out: answer.createdAt >= sheet.writtenAt ? allOf(said.texts) : (sheet.before[on] ?? allOf(said.texts)) } : said
      brought[on] = answer.id
      continue
    }
    const { changeDocument, keepVersion, readDocument, activeDocument, activeProject, liveRole, unsaved } = studio()
    if (given.has(answer.id)) {
      if (!unsaved.has(on)) brought[on] = answer.id
      continue
    }
    const out = answer.said === 'published'
    // A page left open with words of its own takes the change a second time: the first is told.
    const made: { one?: Came; now?: StudioDocument } = {}
    const done = await changeDocument(on, (doc) => {
      // The one kept, not what a change of its words makes of it: taken back, the post has that again.
      const stage = chosenStage(doc, POST_STAGES)
      if (projectIdOf(doc) !== sheet.projectId) return doc
      const next = out ? (stage.out ? doc : setPostStage(doc, OUT, POST_STAGES)) : stage.out && was[on] ? setPostStage(doc, was[on], POST_STAGES) : doc
      if (next === doc) return doc
      if (out) was[on] = stage.id
      made.now ??= next
      made.one ??= { title: doc.title.trim() || 'Untitled', out, held: stage.held === true, changed: false }
      return next
    })
    if (!done) {
      if (notYet === null || answer.createdAt < notYet) notYet = answer.createdAt
      continue
    }
    const { one, now } = made
    const own = liveRole === null && activeDocument?.id === on
    if (own && one) given.add(answer.id)
    else brought[on] = answer.id

    const { out: _out, ...said } = memory[on]!
    const words = answer.createdAt >= sheet.writtenAt ? allOf(said.texts) : (sheet.before[on] ?? allOf(said.texts))
    memory[on] = out ? { ...said, out: words } : said
    if (!one || !now) continue
    const post = postingSheetOf([now], activeProject, publishLanguageFor('en')).posts[0]
    came.push({ ...one, changed: out && post !== undefined && allOf(Object.fromEntries(post.texts.map(({ id, text }) => [id, text]))) !== words })
    if (out && !own) keepVersion(activeDocument?.id === on ? now : ((await readDocument(on).catch(() => undefined)) ?? now), `Published, ${answeredAt(answer.createdAt)}`)
  }
  const seen = answers.reduce((latest, { createdAt }) => (createdAt > latest && (notYet === null || createdAt < notYet) ? createdAt : latest), sheet.seen)
  return { row: { ...row, sheet: { ...sheet, memory, brought, was, seen } }, said: sheetSaid(came) }
}
