/**
 * WHAT A PAGE OF THE NOTEBOOK CAN BECOME, AND HOW IT GOES OUT (ADR 0262): Turn into, Also for, Move to a
 * project, Copy, Open in X and Mark as published. One list of acts, which the button over the page, the
 * File menu, the palette and a phone's More are all made from.
 *
 * The kinds are the Campaign's own records (`packs/src/posts.ts`), so another platform there is another
 * row here.
 *
 * Precedent: `reference/patterns/turning-a-note-into-something.md`.
 */
import { useSyncExternalStore } from 'react'
import { capCount, capSentence, documentIsPredominantlyArabic, duplicateDocument, NOTE_FORMAT_ID, projectIdOf, type DocumentSummary, type Format, type Section, type StudioDocument } from '@katib/core'
import { setPicture } from '@katib/core/pictures'
import { turnInto } from '@katib/core/turnInto'
import { fetchTypeData, findFormat, listOfferedProjectTypes } from '@katib/packs'
import { placeOf, POST_PLATFORMS, X_POST_CAP } from '@katib/packs/posts'
import { errorNotice, infoNotice, partNotLoaded } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'
import { currentWindowClass } from '@/shared/useCompactShell'
import { asItGoesOut, postText, xCount } from '../calendar/asPasted'
import { placesIn, shownIn } from '../calendar/postPictures'
import type { TypeActs } from '../typeParts'

type Studio = ReturnType<typeof useStudio>

export const NOTE = 'Note'
/** The platforms with their kinds, as the menus list them. */
export const KINDS = POST_PLATFORMS.map(({ label, kinds }) => ({ label, kinds: kinds.map(({ label: kind, format }) => ({ id: format.id, kind, label: format.label })) }))

const stampFor = (doc: StudioDocument) => ({ mintId: () => crypto.randomUUID(), language: documentIsPredominantlyArabic(doc) ? 'ar' : null })

/** What a project can be started as from a page: any that is not made out of a list of examples. */
export const newProjects = () => listOfferedProjectTypes().filter(({ fromMaterial }) => !fromMaterial)

/** The Formats' records, or a notice that they could not be fetched. */
async function here(studio: Studio, ids: readonly string[]): Promise<boolean> {
  try {
    await fetchTypeData(ids)
    return true
  } catch {
    studio.showNotice(partNotLoaded())
    return false
  }
}

/* ---- turn into ------------------------------------------------------------------------------- */

const written = (text: string) => text.replace(/\s/g, '').length

/** Where the caret was, by how much is written before it: a turn moves the words and changes none. */
function sameWords(before: StudioDocument, after: StudioDocument, caret: ReturnType<TypeActs['caret']>): { id: string; at: number } | null {
  if (!caret || caret.position === null) return null
  let left = 0
  for (const { id, body } of before.sections) {
    left += written(id === caret.sectionId ? body.slice(0, caret.position) : body)
    if (id === caret.sectionId) break
  }
  let last: { id: string; at: number } | null = null
  for (const { id, body } of after.sections) {
    const here = written(body)
    if (here > 0 || last === null) last = { id, at: body.length }
    if (left > here) {
      left -= here
      continue
    }
    let at = 0
    while (at < body.length && left > 0) left -= /\s/.test(body[at++]!) ? 0 : 1
    return { id, at }
  }
  return last
}

/** The turn, with the picture the page was seen with in the first place the new kind has for one. */
export function turned(was: StudioDocument, from: Format, to: Format): StudioDocument {
  const now = turnInto(was, from, to, stampFor(was))
  const [first, ...rest] = placesIn(now)
  if (first === undefined || [first, ...rest].some((on) => shownIn(now, on))) return now
  const picture = was.picture ?? was.sections.find((part) => part.picture !== undefined)?.picture
  return picture === undefined ? now : setPicture(now, first, picture)
}

export async function turn(acts: TypeActs, formatId: string): Promise<void> {
  const asked = acts.studio().activeDocument?.id
  if (!(await here(acts.studio(), [formatId]))) return
  const { activeDocument: doc, activeFormat: from, changeDocument, keepVersion } = acts.studio()
  const to = findFormat(formatId)
  if (!doc || doc.id !== asked || !from || !to || from.id === to.id) return
  // Its other parts are lines of the words once it is another kind, so what it was is kept.
  if (from.plainWords && doc.sections.some(({ body }) => body.trim())) keepVersion(doc, from.label)
  const caret = acts.caret()
  let after = doc
  await changeDocument(doc.id, (now) => (after = turned(now, from, to)))
  const words = sameWords(doc, after, caret)
  if (words) acts.landed(words.id, { start: words.at, end: words.at })
}

/* ---- the same thing for another platform ----------------------------------------------------- */

const rootOf = ({ id, ancestry }: Pick<StudioDocument, 'id' | 'ancestry'>) => (ancestry?.kind === 'derived' ? ancestry.sourceDocumentId : id)
/** The other versions of the same thing, in the Notebook with it. */
export const othersOf = (studio: Pick<Studio, 'activeDocument' | 'documents'>): DocumentSummary[] => {
  const { activeDocument: doc, documents } = studio
  return doc ? documents.filter((one) => one.id !== doc.id && projectIdOf(one) === projectIdOf(doc) && rootOf(one) === rootOf(doc)) : []
}
export const otherAs = (studio: Pick<Studio, 'activeDocument' | 'documents'>, formatId: string) => othersOf(studio).find((one) => one.formatId === formatId)

/** What the pane beside the page is asked to show of another version. */
export const BESIDE = 'also:'

/** The open one's words as another kind, a page of its own with the first beside it. */
export async function alsoFor(acts: TypeActs, formatId: string): Promise<void> {
  const { activeDocument: doc, activeFormat: from } = acts.studio()
  if (!doc || !from) return
  const beside = () => currentWindowClass() !== 'compact' && acts.showPane(`${BESIDE}${doc.id}`)
  const held = otherAs(acts.studio(), formatId)
  if (held) {
    await acts.studio().openDocument(held.id)
    return void beside()
  }
  if (!(await here(acts.studio(), [formatId]))) return
  const to = findFormat(formatId)
  if (!to) return
  await acts.studio().createDocument(formatId, projectIdOf(doc), undefined, (made) => {
    const mint = () => crypto.randomUUID()
    const { comments: _comments, publishedAt: _out, ...copy } = duplicateDocument(turned(doc, from, to), { id: made.id, now: made.createdAt, sectionId: mint })
    return { ...copy, title: doc.title, status: made.status, ancestry: { kind: 'derived', sourceDocumentId: rootOf(doc), sourceTitle: doc.title, derivedAt: made.createdAt } }
  })
  if (acts.studio().activeDocument?.id !== doc.id) beside()
}

/* ---- out ------------------------------------------------------------------------------------- */

/** What Copy gives of a page: a thread's posts one at a time, a post's words or caption, a note whole.
 *  `name` is what the button says after Copy; a post alone needs no number, and a note no name. */
export interface Out {
  posts: readonly { name: string; text: string }[]
}

export function outOf(studio: Pick<Studio, 'activeDocument' | 'activeFormat' | 'activeProject'>): Out {
  const { activeDocument, activeFormat: format, activeProject } = studio
  if (!activeDocument || !format) return { posts: [] }
  const doc = asItGoesOut(activeDocument, activeProject)
  const text = (parts: readonly Section[]) => parts.map((part) => postText(doc, part)).filter(Boolean).join('\n\n')
  const words = format.plainWords
  // A thread: each of its parts is a post.
  if (words?.first !== undefined) {
    const posts = doc.sections.map((part) => postText(doc, part)).filter(Boolean)
    return { posts: posts.map((one, at) => ({ name: posts.length > 1 ? `post ${at + 1}` : 'post', text: one })) }
  }
  const caption = doc.sections.filter(({ role }) => role === 'caption' || role === 'words')
  const said = words && text(caption)
  if (said) return { posts: [{ name: caption[0]!.role === 'caption' ? 'caption' : 'post', text: said }] }
  const whole = text(doc.sections)
  return { posts: whole ? [{ name: words ? 'words' : '', text: whole }] : [] }
}

/** Which post of a thread is next, by its page. Kept while the tab is open: somebody posting goes to X
 *  and comes back. */
const next = new Map<string, number>()
const watching = new Set<() => void>()
const watch = (told: () => void) => {
  watching.add(told)
  return () => void watching.delete(told)
}
export const nextOf = (id: string | undefined, { posts }: Out) => Math.min(next.get(id ?? '') ?? 0, Math.max(0, posts.length - 1))
export const useNext = (id: string | undefined, out: Out) => {
  useSyncExternalStore(watch, () => next.get(id ?? '') ?? 0)
  return nextOf(id, out)
}
function goOn(id: string, out: Out) {
  next.set(id, (nextOf(id, out) + 1) % out.posts.length)
  for (const told of watching) told()
}

export const NOTHING = 'Nothing is written yet.'

/** "Copy", "Copy post 2", "Copy caption". */
export const copyLabel = (out: Out, at: number) => ['Copy', out.posts[at]?.name].filter(Boolean).join(' ')

export async function copy(studio: Studio): Promise<void> {
  const out = outOf(studio)
  const id = studio.activeDocument!.id
  const at = nextOf(id, out)
  const post = out.posts[at]
  if (!post) return
  const said = post.name || 'note'
  const Said = `${said[0]!.toUpperCase()}${said.slice(1)}`
  try {
    await navigator.clipboard.writeText(post.text)
    studio.showNotice(infoNotice(`${Said} copied.`))
    goOn(id, out)
  } catch {
    // Refused, or absent on a page with no secure address.
    studio.showNotice(errorNotice(`The ${said} could not be copied.`))
  }
}

/** X's own page for writing a post, with the words in it and nothing else (docs.x.com, "Web Intent",
 *  read 2026-12-28). It opens in the X app where a phone has one. */
const X_BOX = 'https://x.com/intent/tweet?text='

/** Is it something for X, or nothing chosen yet? */
export const forX = (format: Format | null) => !!format && (format.id === NOTE_FORMAT_ID || placeOf(format.id)?.platform.id === 'x')
/** Why its next post cannot go into X's box, or null where it can. */
export function whyNotX(studio: Studio): string | null {
  const out = outOf(studio)
  const post = out.posts[nextOf(studio.activeDocument?.id, out)]
  if (!post) return NOTHING
  const count = capCount(post.text, X_POST_CAP, xCount)
  return count.over ? capSentence(count) : null
}
export function openInX(studio: Studio): void {
  const out = outOf(studio)
  const id = studio.activeDocument!.id
  const post = out.posts[nextOf(id, out)]
  if (!post) return
  window.open(`${X_BOX}${encodeURIComponent(post.text)}`, '_blank', 'noopener,noreferrer')
  goOn(id, out)
}

/** Out, or back among the notes. On a phone the list is next; at the desk the page stays. */
export async function publish(acts: TypeActs, out: boolean): Promise<void> {
  const { activeDocument: doc, changeDocument, showNotice, closeDocument } = acts.studio()
  if (!doc) return
  const set = (at: string | undefined) =>
    changeDocument(doc.id, ({ publishedAt: _was, ...now }) => (at ? { ...now, publishedAt: at } : now))
  if (!(await set(out ? new Date().toISOString() : undefined))) return showNotice(errorNotice('Sorry, that could not be changed.'))
  if (out && currentWindowClass() === 'compact') closeDocument()
  showNotice({
    kind: 'info',
    text: out ? 'Moved to Published' : 'Moved to the Notebook',
    action: { label: 'Undo', run: () => void acts.studio().changeDocument(doc.id, ({ publishedAt: _now, ...now }) => (doc.publishedAt ? { ...now, publishedAt: doc.publishedAt } : now)) },
  })
}
