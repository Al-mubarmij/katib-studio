/**
 * THE POSTS A CLIENT APPROVES, out of a campaign's own (ADR 0258 point 15): each as its readers will see it,
 * by its day and hour, with the pages and pictures that were ticked beside them. How the page reads is
 * `core/approvalSheet.ts`'s, which part stands where is the kind's own frame (`packs/posts.ts`), and which
 * words an answer covers is here: every part she is shown, and no part nobody is asked about.
 *
 * Drawn from `reference/social-media-in-the-campaign-2026-12-26/08-an-answer-on-each-post.png`.
 */
import { listComma } from '@katib/core/listComma'
import { deliverySectionTitle, formatLength, isolateAuto, isUnasked, toNumerals, withDeliveryTitles, withRowsNamed, writtenSections, type MaterialItem, type Project, type Section, type StudioDocument } from '@katib/core'
import { coveredNow, picturesFor, type Asked } from '@katib/core/answers'
import { approvalSheetHtml, marksOfWordings, type ApprovalLook, type ApprovalSheet, type ApprovalText, type ApprovalThing } from '@katib/core/approvalSheet'
import { stageOf } from '@katib/core/episodes'
import { creatorOf, dayOf, dayWordsIn, hourOf, inOrder, timeZoneOf, zoneHere } from '@katib/core/posts'
import { momentOnSheet } from '@katib/core/sheetFollow'
import { linkDigits } from '@katib/core/sheetOnALink'
import type { SheetLanguage } from '@katib/core/sheetPage'
import { tableOf, tableRows } from '@katib/core/tableRows'
import { formatFor, previewFrameFor } from '@katib/packs'
import { CREATOR_ROLES, placeOf, POST_STAGES } from '@katib/packs/posts'
import { notRead } from '../answers/sendingWords'
import { picturesToSend, type PictureOf } from '../pictures/toSend'
import type { PageToSend } from '../publish/SendPageWindow'
import type { SentPage } from '../publish/sentPages'
import type { AskedParts } from '../typeParts'
import { asItGoesOut, postText } from './asPasted'
import { creatorIn, creatorsIn, type Creator } from './creators'
import { placedOn } from './postPictures'
import { postSaid } from './postSaid'
import { countedInArabic, sheetNumerals } from './sheetWords'

type Holder = Pick<Project, 'id' | 'title' | 'metadata'>
/** One thing to approve: a post or a page, or a picture among a document's materials, `src` once it is read. */
export interface Chosen {
  document: StudioDocument
  material?: MaterialItem
  src?: string
}

export const isPost = ({ formatId }: Pick<StudioDocument, 'formatId'>): boolean => placeOf(formatId) !== null

/** What of it an answer covers. */
export const coversOf = ({ document, material }: Chosen): Omit<Asked, 'on'> => {
  const format = formatFor(document.formatId)
  const asked = material ? document : { ...document, sections: document.sections.filter((section) => !isUnasked(format, section)) }
  const pictures = material || !isPost(document) ? [] : picturesFor(document, { page: true })
  return { documentId: document.id, ...(material && { materialId: material.id }), covers: coveredNow(asked, material ? { materialId: material.id } : { page: true }), ...(pictures.length > 0 && { pictures }) }
}
/** Whether there is anything to answer: words, or a picture. */
const isAskable = (one: Chosen): boolean => {
  const { covers, pictures = [] } = coversOf(one)
  return covers.length + pictures.length > 0
}

/** The posts first, by day and hour, then the pages and the pictures as the project has them. */
export const inPageOrder = (chosen: readonly Chosen[]): Chosen[] => {
  const posts = chosen.filter(({ document, material }) => !material && isPost(document))
  return [...inOrder(posts.map(({ document }) => document)).map((document) => ({ document })), ...chosen.filter((one) => !posts.includes(one))]
}

const NO_PICTURES: PictureOf = () => undefined

function lookOf(doc: StudioDocument, project: Holder, arabic: boolean, pictureOf: PictureOf): ApprovalLook[] {
  const format = formatFor(doc.formatId)
  const post = postSaid(doc, project, arabic)!
  const shown = (text: string) => toNumerals(text, sheetNumerals(project, arabic))
  const frame = previewFrameFor(format)?.post
  const table = tableOf(format)
  const written = doc.sections.filter((section) => section.body.trim() !== '' && !isUnasked(format, section))
  const textOf = (section: Section, name?: string): ApprovalText => ({ id: section.id, ...(name && { name }), text: postText(doc, section) })
  const has = ({ id }: Section) => pictureOf(doc, id) !== undefined
  const taken = new Set<Section>()
  const take = (roles: readonly string[]) => written.filter((section) => section.role !== undefined && roles.includes(section.role) && !taken.has(section) && taken.add(section))
  const looks: ApprovalLook[] = []

  const its = pictureOf(doc, '')
  const cover = its && frame?.picture?.cover === true
  if (cover) looks.push({ plates: [{ on: [], shows: [], picture: its, name: arabic ? 'الغلاف' : 'Cover' }] })
  const said = (role: string | undefined) => doc.sections.find((section) => role !== undefined && section.role === role)?.body.trim() ?? ''

  if (frame?.slides) take([frame.slides])
  const slides = doc.sections.filter((section) => frame?.slides !== undefined && section.role === frame.slides && (taken.has(section) || has(section)))
  if (slides.length > 0) looks.push({ plates: slides.map((slide) => ({ on: taken.has(slide) ? [textOf(slide)] : [], shows: [], picture: pictureOf(doc, slide.id) })) })
  else if (frame?.plate) {
    const [on, shows] = [take(frame.plate.on), take(frame.plate.shows)]
    // One that stands under the words comes after them.
    if (its && frame.picture?.under) looks.push({ texts: take(frame.words).map((section) => textOf(section)) })
    if (on.length + shows.length > 0 || its) looks.push({ plates: [{ on: on.map((section) => textOf(section)), shows: shows.map((section) => textOf(section)), ...(its && { picture: its, alt: said(frame.picture?.alt) }) }] })
  }
  if (table && format) {
    const { across } = table.rows
    const all = tableRows(doc, format, 1)
    // A time is said where the writer has typed every one: a guess is nothing to approve.
    const timed = across.times !== undefined && all.every(({ planned }) => planned !== undefined)
    const rows = all.flatMap(({ cells, start }, at) => {
      const parts = cells.filter((cell) => cell !== undefined && written.includes(cell)) as Section[]
      for (const part of parts) taken.add(part)
      const picture = cells.flatMap((cell) => (cell && pictureOf(doc, cell.id)) ?? [])[0]
      const covered = (role: string | undefined) => picture !== undefined && role !== undefined && (role === frame?.film?.on || frame?.picture?.of?.includes(role) === true)
      return parts.length === 0 && !picture ? [] : [{ ...(picture && { picture }), head: shown(timed && start !== null ? formatLength(start) : `${(arabic && across.oneIn?.ar) || across.one} ${at + 1}`), parts: parts.map((part) => ({ ...textOf(part, post.labelOf(part.role)), ...(covered(part.role) && { covered: true as const }) })) }]
    })
    if (rows.length > 0) looks.push({ rows })
  }
  // The post's own words need no name, and each of several says which it is.
  const ofTheirOwn = (section: Section) => frame?.slides !== section.role && !table && has(section)
  const texts = doc.sections.filter((section) => (written.includes(section) && !taken.has(section)) || ofTheirOwn(section)).map((section) => {
    const own = frame?.words.includes(section.role ?? '') === true
    const picture = pictureOf(doc, section.id)
    return { ...textOf(section, post.numbered(doc.sections.indexOf(section), false) ?? (own ? undefined : post.labelOf(section.role) || section.title.trim())), ...(picture && { picture }) }
  })
  if (texts.length > 0) looks.push({ texts })
  return looks
}

/** One thing as the page has it, but for the mark of its words. */
function thingOf(chosen: Chosen, project: Holder, language: SheetLanguage, creators: readonly Creator[], pictureOf: PictureOf): Omit<ApprovalThing, 'on'> {
  const arabic = language.dir === 'rtl'
  const { material, src = '' } = chosen
  if (material) return { when: '', place: '', title: material.title.trim(), named: true, look: [{ picture: { src, alt: material.title.trim() } }] }
  const doc = asItGoesOut(chosen.document, project)
  const post = postSaid(doc, project, arabic)
  if (!post) {
    const format = formatFor(doc.formatId)
    const texts = writtenSections(withRowsNamed(withDeliveryTitles(doc, format, language), format)).map((section) => ({ id: section.id, name: section.title.trim(), text: postText(doc, section) }))
    return { when: '', place: '', title: doc.title.trim(), named: true, look: [{ texts: texts.map(({ name, ...text }) => (name && name !== doc.title.trim() ? { ...text, name } : text)) }] }
  }
  const days = dayWordsIn(language.code, project)
  const [day, hour, creator] = [dayOf(doc), hourOf(doc), creatorIn(creators, doc)]
  return {
    when: day ? [days.day(day), ...(hour ? [days.hour(hour)] : [])].join(listComma(language.code)) : '',
    place: [post.place, ...(creator ? [creator.name] : [])].join(listComma(language.code)),
    title: doc.title.trim() || post.said,
    ...(stageOf(doc, POST_STAGES).out && { out: true as const }),
    look: lookOf(doc, project, arabic, pictureOf),
  }
}

/** A creator's own page over the posts: every part of it that is written. */
const toldOf = (page: StudioDocument, project: Holder, language: SheetLanguage): NonNullable<ApprovalSheet['told']> => {
  const doc = asItGoesOut(page, project)
  const format = formatFor(doc.formatId)
  return writtenSections(doc).map((section) => ({
    id: section.id,
    name: deliverySectionTitle(section, format, language).trim(),
    text: postText(doc, section),
    ...(section.role === CREATOR_ROLES.seen && { seen: true }),
    ...(section.role === CREATOR_ROLES.copied && { copied: true }),
  }))
}

/** The posts a creator is asked about: every one that goes out on their account and has words, but one on hold. */
export const postsOf = (creatorId: string, job: readonly StudioDocument[]): Chosen[] =>
  inPageOrder(job.filter((doc) => isPost(doc) && creatorOf(doc) === creatorId && !stageOf(doc, POST_STAGES).held).map((document) => ({ document }))).filter(isAskable)

/** A short mark of what the page says of one thing, to know that the work says something else. */
const markOf = (said: unknown): string => {
  let [a, b] = [7, 11]
  for (const char of JSON.stringify(said, (key, value: unknown) => (key === 'src' ? undefined : value))) {
    a = Math.imul(a ^ char.codePointAt(0)!, 0x9e3779b1)
    b = Math.imul(b ^ (a >>> 15), 0x85ebca77) + a
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36)
}

const RANGE = {
  en: { posts: (count: number, shown: string) => (count === 1 ? '1 post' : `${shown} posts`), from: (first: string, last: string) => `${first} to ${last}`, by: (name: string) => `From ${name}`, comma: ', ' },
  ar: { posts: (count: number, shown: string) => countedInArabic(count, shown, ['منشور واحد', 'منشوران', 'منشورات', 'منشورًا']), from: (first: string, last: string) => `من ${first} إلى ${last}`, by: (name: string) => `من ${name}`, comma: /* @__PURE__ */ listComma('ar') },
}

/** Whose page it is, and the work it is of. On a creator's own page nothing says that a post is theirs. */
interface Of {
  job: readonly StudioDocument[]
  creator?: StudioDocument
  /** The pictures as they are sent; none where the page is only compared. */
  pictures?: PictureOf
}

/** The page as `core/approvalSheet.ts` writes it: `at` are the marks of its things. */
export function sheetToApprove(chosen: readonly Chosen[], project: Holder, language: SheetLanguage, from: string | undefined, at: readonly string[], { job, creator, pictures = NO_PICTURES }: Of) {
  const arabic = language.dir === 'rtl'
  const words = arabic ? RANGE.ar : RANGE.en
  const numerals = sheetNumerals(project, arabic)
  const creators = creator ? [] : creatorsIn(job)
  const thingsWith = (pictureOf: PictureOf) => chosen.map((one) => thingOf(one, project, language, creators, pictureOf))
  // What it says and which files it shows, however they were made.
  const said = thingsWith(NO_PICTURES)
  const things = pictures === NO_PICTURES ? said : thingsWith(pictures)
  const posts = chosen.filter(({ document, material }) => !material && isPost(document))
  const days = posts.flatMap(({ document }) => dayOf(document) ?? []).sort()
  const day = (one: string) => momentOnSheet(`${one}T12:00:00.000Z`, 'UTC', language.code, linkDigits(numerals), true)
  const [first, last] = [days[0], days.at(-1)]
  // A day and its month stay on one line.
  const whole = (date: string) => day(date).replaceAll(' ', '\u00A0')
  const range = !first || !last ? [] : [first === last ? whole(first) : words.from(whole(first), whole(last))]
  const told = creator && toldOf(creator, project, language)
  const sheet: ApprovalSheet = {
    project: project.title,
    about: [
      ...(creator?.title.trim() ? [creator.title.trim()] : []),
      ...(posts.length > 0 ? [[words.posts(posts.length, toNumerals(String(posts.length), numerals)), ...range].join(words.comma)] : []),
      ...(from?.trim() ? [words.by(from.trim())] : []),
    ],
    zone: timeZoneOf(project) ?? zoneHere(),
    language,
    numerals,
    things: things.map((thing, index) => ({ on: at[index]!, ...thing })),
    ...(told && { told }),
  }
  return { sheet, shown: said.map((thing, index) => markOf([thing, chosen[index]!.material?.file?.key, ...(coversOf(chosen[index]!).pictures ?? [])])), ...(told && { told: markOf(told) }) }
}

/** The page, what it asks, and what the studio keeps of it. `before` is the link it is sent to again. */
export function pageToApprove(chosen: readonly Chosen[], project: Holder, language: SheetLanguage, from: string | undefined, before: SentPage | undefined, of: Of): PageToSend {
  const { at, asks } = marksOfWordings(chosen.map(coversOf), before?.asks)
  const creator = of.creator ?? of.job.find(({ id }) => id === before?.posts?.creator?.id)
  const { sheet, shown, told } = sheetToApprove(chosen, project, language, from, at, { ...of, creator })
  return { html: approvalSheetHtml(sheet), lang: language.code, dir: language.dir, asks, posts: { projectId: project.id, at, shown, ...(creator && { creator: { id: creator.id, told: told! } }) } }
}

/** What a link holds, out of the work as it is now; what has gone from it since, or has nothing in it, is
 *  not on it any more. A creator's holds whatever is theirs now. */
export function heldBy({ asks = [], posts }: SentPage, job: readonly StudioDocument[]): Chosen[] {
  if (posts?.creator) return postsOf(posts.creator.id, job)
  const held = (posts?.at ?? []).flatMap((on): Chosen[] => {
    const asked = asks.find((one) => one.on === on)
    const document = job.find(({ id }) => id === asked?.documentId)
    if (!asked || !document) return []
    const material = asked.materialId === undefined ? undefined : document.materials?.find(({ id }) => id === asked.materialId)
    return asked.materialId !== undefined && !material ? [] : [{ document, ...(material && { material }) }]
  })
  return inPageOrder(held.filter(isAskable))
}

/** How much of a link the work says otherwise than the page does, in words. */
export function changed(row: SentPage, job: readonly StudioDocument[], project: Holder, language: SheetLanguage): string | undefined {
  const { asks = [], posts } = row
  if (!posts || job.length === 0) return undefined
  const creator = job.find(({ id }) => id === posts.creator?.id)
  const held = heldBy(row, job)
  const { shown, told } = sheetToApprove(held, project, language, undefined, held.map(() => ''), { job, creator })
  const now = new Map(held.map(({ document, material }, index) => [`${document.id} ${material?.id ?? ''}`, shown[index]]))
  const was = new Map(posts.at.flatMap((on, index) => {
    const asked = asks.find((one) => one.on === on)
    return asked ? [[`${asked.documentId} ${asked.materialId ?? ''}`, posts.shown[index]]] : []
  }))
  const count = [...new Set([...was.keys(), ...now.keys()])].filter((key) => now.get(key) !== was.get(key)).length
  const what = [...(count > 0 ? [count === 1 ? '1 post' : `${count} posts`] : []), ...(posts.creator && told !== posts.creator.told ? [count > 0 ? 'the page' : 'The page'] : [])]
  return what.length === 0 ? undefined : `${what.join(' and ')} changed since`
}

/** The campaign's posts for a list to choose from, in the order they go out. */
export const listed = (job: readonly StudioDocument[], project: Holder, language: string | null): { document: StudioDocument; facts: string }[] => {
  const [days, creators] = [dayWordsIn(language, project), creatorsIn(job)]
  return inOrder(job.filter(isPost)).map((document) => {
    const { platform, kind } = placeOf(document.formatId)!
    const [day, creator] = [dayOf(document), creatorIn(creators, document)]
    return { document, facts: [...(day ? [days.short(day)] : []), platform.label, kind, ...(creator ? [isolateAuto(creator.name)] : [])].join(' · ') }
  })
}

/** Those a new link starts with from the Calendar: the posts a client could be asked about, and has not said
 *  yes to: a day and words, not out, not waiting, not approved. Of the project's other pages none, or an email
 *  with a day, sent long ago, is asked about too. */
export const firstToAsk = (job: readonly StudioDocument[]): string[] =>
  job.filter(isPost).filter((doc) => {
    const { out, held, rests } = stageOf(doc, POST_STAGES)
    return dayOf(doc) !== null && isAskable({ document: doc }) && !out && !held && !rests
  }).map(({ id }) => id)

/** The pictures of what is chosen, or that one of them cannot be read: a yes would be to a post without it. */
export const picturesIn: AskedParts['pictures'] = async (seam, chosen) => {
  const { missing, ...made } = await picturesToSend(seam, chosen.flatMap(({ document, material }) => (material ? [] : placedOn(document))), 'small', 'link')
  return missing.length > 0 ? notRead(missing[0]!.document.title) : made
}

export const PARTS: AskedParts = {
  pictures: picturesIn,
  is: isPost,
  listed,
  first: firstToAsk,
  page: (chosen, project, language, from, before, job, pictures) => pageToApprove(inPageOrder(chosen), project, language, from, before, { job, pictures }),
  held: heldBy,
  changed,
}
