/**
 * WHAT A CAMPAIGN PUTS IN THE FOLDER FOR ITS POSTS (ADR 0258): `calendar.csv`, a row for each in the
 * order they go out and one for each new bio on its day, for whoever plans in a sheet. Its days are written as the ISO has them, which a
 * spreadsheet reads as days in every country, and its words as the posts have them. The designer's sheets
 * are `slidesFile.ts`'s, the films to shoot `filmsFile.ts`'s, and the sheet to post from `postingSheet.ts`'s.
 */
import { projectIdOf, toCsv, type StudioDocument } from '@katib/core'
import { stageOf } from '@katib/core/episodes'
import { dayOf, fromOf, hourOf, ideaOf, inOrder, isPinned } from '@katib/core/posts'
import { bioOf, MESSAGE_PAGE, placeOf, POST_STAGES, PROFILE_PAGE } from '@katib/packs/posts'
import { BIO_SAID, STAGES_AR } from '@katib/packs/postingSheet'
import type { TypeParts } from '../typeParts'
import { ideasIn } from './month'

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

export function calendarCsv(posts: readonly StudioDocument[], ideas: readonly string[], arabic: boolean): string {
  const heads = arabic ? HEADS.ar : HEADS.en
  const bios = posts.flatMap((doc) =>
    doc.sections.flatMap((section) => {
      const [day, account] = [fromOf(section), bioOf(section.role)]
      return day && account ? [[day, '', account.label, (arabic ? BIO_SAID.ar : BIO_SAID.en).new, '', '', '', section.body.trim(), '', '', '']] : []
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
          place.kind,
          doc.title.trim(),
          ideaOf(doc, ideas) ?? '',
          (arabic && STAGES_AR[stage.id]) || stage.label,
          wordsOf(doc, isCaption(doc)),
          wordsOf(doc, (role) => role === 'alt-text'),
          wordsOf(doc, (role) => role === 'first-comment'),
          isPinned(doc) ? heads.at(-1)! : '',
        ],
      ]
    }),
  ]
  // By the day, those with none last, and a bio before its day's posts.
  const when = ([day]: string[]) => day || '~'
  return toCsv([heads, ...rows.sort((a, b) => (when(a) < when(b) ? -1 : when(a) > when(b) ? 1 : 0))])
}

export const files: NonNullable<TypeParts['files']> = async ({ language, studio, pace }) => {
  const { activeDocument, activeProject, documents, readDocument } = studio
  const made: Record<string, string> = {}
  const wanted = documents.filter((doc) => projectIdOf(doc) === activeProject?.id && (onDays(doc) || doc.formatId === MESSAGE_PAGE.id))
  const read = (await Promise.all(wanted.map(async ({ id }) => (id === activeDocument?.id ? activeDocument : readDocument(id).catch(() => undefined))))).filter((doc) => doc !== undefined && doc !== null)
  const posts = read.filter(({ formatId }) => placeOf(formatId))
  const { slideSheets } = await import('./slidesFile')
  const of = await slideSheets(activeDocument && !posts.includes(activeDocument) ? [...posts, activeDocument] : posts, activeProject, language)
  const { filmsToShoot } = await import('./filmsFile')
  const films = await filmsToShoot(posts, activeProject, language, pace)
  if (posts.length === 0) return { files: made, why: { ...films.why, [CALENDAR_FILE]: 'No posts yet.', [POSTING_FILE]: 'No posts yet.' }, of }
  const ideas = read.filter(({ formatId }) => formatId === MESSAGE_PAGE.id).flatMap(ideasIn)
  made[CALENDAR_FILE] = calendarCsv(read.filter(onDays), ideas, language.code.startsWith('ar'))
  const [{ postingSheetOf }, { postingSheetHtml }, { sheetScript }] = await Promise.all([import('./postingSheet'), import('@katib/core/postingSheet'), import('@katib/core/postingSheetPage')])
  const sheet = postingSheetOf(read.filter(onDays), activeProject, language)
  if (sheet.posts.length > 0) made[POSTING_FILE] = postingSheetHtml(sheet, {}, { script: sheetScript() })
  return { files: { ...made, ...films.files }, why: { ...films.why, ...(sheet.posts.length === 0 && { [POSTING_FILE]: 'No post has a day yet.' }) }, of }
}
