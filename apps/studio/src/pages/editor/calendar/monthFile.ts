/**
 * WHAT A CAMPAIGN PUTS IN THE FOLDER FOR ITS POSTS (ADR 0258): `calendar.csv`, a row for each in the
 * order they go out and one for each new bio on its day, for whoever plans in a sheet. Its days are written as the ISO has them, which a
 * spreadsheet reads as days in every country, and its words as the posts have them. The designer's sheets
 * are `slidesFile.ts`'s, a creator's own page `creatorFile.ts`'s, the films to shoot `filmsFile.ts`'s, the sheet to post from `postingSheet.ts`'s and
 * the replies `repliesFile.ts`'s.
 */
import { projectIdOf, toCsv, type PublishMade, type StudioDocument } from '@katib/core'
import { stageOf } from '@katib/core/episodes'
import { dayOf, fromOf, hourOf, ideaOf, inOrder, isPinned } from '@katib/core/posts'
import { formatFor } from '@katib/packs'
import { bioOf, LAID_OUT_ROLES, MESSAGE_PAGE, placeOf, POST_STAGES, PROFILE_PAGE, REPLIES_PAGE } from '@katib/packs/posts'
import { BIO_SAID, KINDS_SAID, STAGES_AR } from '@katib/packs/postingSheet'
import type { TypeParts } from '../typeParts'
import { creatorIn, creatorsIn, isCreatorPage, type Creator } from './creators'
import { ideasIn } from './month'
import type { repliesOf } from './repliesFile'

export const CALENDAR_FILE = 'publish.campaign.calendar'
export const POSTING_FILE = 'publish.campaign.posts-html'

const HEADS = {
  en: ['Day', 'Hour', 'Platform', 'Kind', 'Title', 'Idea', 'Stage', 'Caption', 'Alt text', 'First comment', 'Pinned'],
  ar: ['اليوم', 'الساعة', 'المنصة', 'النوع', 'العنوان', 'الفكرة', 'المرحلة', 'الكابشن', 'النص البديل', 'التعليق الأول', 'مثبّت'],
}

/** The pages with something on a day: the posts, and the bios. */
const onDays = ({ formatId }: Pick<StudioDocument, 'formatId'>) => placeOf(formatId) || formatId === PROFILE_PAGE.id

/** The words that go up beside the picture: the caption, or on X the post itself. */
const isCaption = (doc: StudioDocument) => {
  const roles = new Set(doc.sections.map(({ role }) => role))
  return (role: string | undefined) => (roles.has('caption') ? role === 'caption' : role !== undefined && ['words', 'hook', 'point', 'cta'].includes(role))
}
const wordsOf = (doc: StudioDocument, is: (role: string | undefined) => boolean) => doc.sections.flatMap(({ role, body }) => (is(role) && body.trim() ? [body.trim()] : [])).join('\n\n')

export function calendarCsv(posts: readonly StudioDocument[], ideas: readonly string[], arabic: boolean, creators: readonly Creator[] = []): string {
  const heads = arabic ? HEADS.ar : HEADS.en
  // A column of its own once a post goes out on a creator's account.
  const whose = posts.some((doc) => creatorIn(creators, doc))
  const bios = posts.flatMap((doc) =>
    doc.sections.flatMap((section) => {
      const [day, account] = [fromOf(section), bioOf(section.role)]
      return day && account ? [[day, '', account.label, (arabic ? BIO_SAID.ar : BIO_SAID.en).new, '', '', '', section.body.trim(), '', '', '', ...(whose ? [''] : [])]] : []
    }),
  )
  const rows = [
    ...bios,
    ...inOrder(posts).flatMap((doc) => {
      const place = placeOf(doc.formatId)
      if (!place) return []
      const stage = stageOf(doc, POST_STAGES)
      return [
        [
          dayOf(doc) ?? '',
          hourOf(doc) ?? '',
          place.platform.label,
          (arabic && KINDS_SAID[doc.formatId]?.ar) || place.kind,
          doc.title.trim(),
          ideaOf(doc, ideas) ?? '',
          (arabic && STAGES_AR[stage.id]) || stage.label,
          wordsOf(doc, isCaption(doc)),
          wordsOf(doc, (role) => role === 'alt-text'),
          wordsOf(doc, (role) => role === 'first-comment'),
          isPinned(doc) ? heads.at(-1)! : '',
          ...(whose ? [creatorIn(creators, doc)?.name ?? ''] : []),
        ],
      ]
    }),
  ]
  // By the day, those with none last, and a bio before its day's posts.
  const when = ([day]: string[]) => day || '~'
  return toCsv([[...heads, ...(whose ? [arabic ? 'صانع المحتوى' : 'Creator'] : [])], ...rows.sort((a, b) => (when(a) < when(b) ? -1 : when(a) > when(b) ? 1 : 0))])
}

/** An ad has no day and no place, and words that go on its picture as a post's do. */
const drawsWords = ({ formatId }: Pick<StudioDocument, 'formatId'>) => formatFor(formatId)?.structureTemplate.some(({ role }) => LAID_OUT_ROLES.includes(role)) === true

export const files: NonNullable<TypeParts['files']> = async ({ document: open, language, studio, pace }) => {
  // The page that is open as it reads now, which the studio given here may be behind.
  const { activeProject, documents, readDocument } = studio
  const made: Record<string, string> = {}
  const wanted = documents.filter((doc) => projectIdOf(doc) === activeProject?.id && (onDays(doc) || drawsWords(doc) || doc.formatId === MESSAGE_PAGE.id || doc.formatId === REPLIES_PAGE.id || isCreatorPage(doc)))
  const read = (await Promise.all(wanted.map(async ({ id }) => (id === open.id ? open : readDocument(id).catch(() => undefined))))).filter((doc) => doc !== undefined && doc !== null)
  const posts = read.filter(({ formatId }) => placeOf(formatId))
  const { slideSheets } = await import('./slidesFile')
  const of: Record<string, Omit<PublishMade, 'of'>> = { ...(await slideSheets([...new Set([...read.filter((doc) => placeOf(doc.formatId) || drawsWords(doc)), open])], activeProject, language)) }
  const theirs = await (await import('./creatorFile')).creatorPages(studio.materialSeam, read, open, activeProject, language)
  for (const [id, one] of Object.entries(theirs)) of[id] = { files: { ...of[id]?.files, ...one.files }, why: { ...of[id]?.why, ...one.why } }
  const { filmsToShoot } = await import('./filmsFile')
  const films = await filmsToShoot(posts, activeProject, language, pace)
  const why: Record<string, string> = { ...films.why }
  const answers = await repliesFiles(read.filter(({ formatId }) => formatId === REPLIES_PAGE.id), activeProject, language)
  for (const id of REPLIES_FILES) if (!answers[id]) why[id] = 'No replies yet.'
  const dated = read.filter(onDays)
  const ideas = read.filter(({ formatId }) => formatId === MESSAGE_PAGE.id).flatMap(ideasIn)
  if (posts.length > 0 || dated.some(({ sections }) => sections.some(fromOf))) {
    made[CALENDAR_FILE] = calendarCsv(dated, ideas, language.code.startsWith('ar'), creatorsIn(read))
  } else why[CALENDAR_FILE] = 'No posts yet.'
  const [{ picturesOnIt, postingSheetOf }, { picturesToSend }, { postingSheetHtml }, { sheetScript }] = await Promise.all([import('./postingSheet'), import('../pictures/toSend'), import('@katib/core/postingSheet'), import('@katib/core/postingSheetPage')])
  const onSheet = [...dated, ...read.filter(isCreatorPage)]
  const sheetWith = (pictures?: Parameters<typeof postingSheetOf>[4]) => postingSheetOf(onSheet, activeProject, language, undefined, pictures)
  const sheet = sheetWith((await picturesToSend(studio.materialSeam, picturesOnIt(sheetWith(), onSheet), 'own', 'file')).of)
  if (sheet.posts.length > 0) made[POSTING_FILE] = postingSheetHtml(sheet, {}, { script: sheetScript() })
  else why[POSTING_FILE] = posts.length === 0 ? 'No posts yet.' : 'No post has a day yet.'
  const { fileBytes } = await import('@/features/session/materialFileActs')
  return { files: { ...made, ...films.files, ...answers }, why, of, ideas, read: async (document, file) => {
    const kept = await fileBytes(studio.materialSeam, document, file)
    return kept && new Uint8Array(kept.bytes)
  } }
}

const REPLIES_FILES = ['publish.campaign.replies-html', 'publish.campaign.replies-csv'] as const

async function repliesFiles(pages: readonly StudioDocument[], project: Parameters<typeof repliesOf>[1], language: Parameters<typeof repliesOf>[2]): Promise<Partial<Record<(typeof REPLIES_FILES)[number], string>>> {
  if (pages.length === 0) return {}
  const [{ repliesCsv, repliesOf }, { repliesHtml }, { repliesScript }] = await Promise.all([import('./repliesFile'), import('@katib/core/replies'), import('@katib/core/repliesPage')])
  const replies = repliesOf(pages, project, language)
  if (replies.replies.length === 0) return {}
  return { 'publish.campaign.replies-html': repliesHtml(replies, { script: repliesScript() }), 'publish.campaign.replies-csv': repliesCsv(replies) }
}
