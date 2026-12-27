/**
 * WHAT A CAMPAIGN PUTS IN THE FOLDER FOR ITS POSTS (ADR 0258): `calendar.csv`, a row for each in the
 * order they go out, for whoever plans in a sheet. Its days are written as the ISO has them, which a
 * spreadsheet reads as days in every country, and its words as the posts have them. The designer's sheets
 * are `slidesFile.ts`'s, and the films to shoot `filmsFile.ts`'s.
 */
import { projectIdOf, toCsv, type StudioDocument } from '@katib/core'
import { stageOf } from '@katib/core/episodes'
import { dayOf, hourOf, ideaOf, inOrder, isPinned } from '@katib/core/posts'
import { MESSAGE_PAGE, placeOf, POST_STAGES } from '@katib/packs/posts'
import type { TypeParts } from '../typeParts'
import { ideasIn } from './month'

export const CALENDAR_FILE = 'publish.campaign.calendar'

const HEADS = {
  en: ['Day', 'Hour', 'Platform', 'Kind', 'Title', 'Idea', 'Stage', 'Caption', 'Alt text', 'First comment', 'Pinned'],
  ar: ['اليوم', 'الساعة', 'المنصة', 'النوع', 'العنوان', 'الفكرة', 'المرحلة', 'الكابشن', 'النص البديل', 'التعليق الأول', 'مثبّت'],
}

/** The stages, in an Arabic file. */
const STAGES_AR: Record<string, string> = { draft: 'مسودة', review: 'قيد المراجعة', approved: 'معتمد', queued: 'مجدول', published: 'منشور', hold: 'معلّق' }

/** The words that go up beside the picture: the caption, or on X the post itself. */
const isCaption = (doc: StudioDocument) => {
  const roles = new Set(doc.sections.map(({ role }) => role))
  return (role: string | undefined) => (roles.has('caption') ? role === 'caption' : role !== undefined && ['words', 'hook', 'point', 'cta'].includes(role))
}
const wordsOf = (doc: StudioDocument, is: (role: string | undefined) => boolean) => doc.sections.flatMap(({ role, body }) => (is(role) && body.trim() ? [body.trim()] : [])).join('\n\n')

export function calendarCsv(posts: readonly StudioDocument[], ideas: readonly string[], arabic: boolean): string {
  const heads = arabic ? HEADS.ar : HEADS.en
  return toCsv([
    heads,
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
  ])
}

export const files: NonNullable<TypeParts['files']> = async ({ language, studio, pace }) => {
  const { activeDocument, activeProject, documents, readDocument } = studio
  const made: Record<string, string> = {}
  const wanted = documents.filter((doc) => projectIdOf(doc) === activeProject?.id && (placeOf(doc.formatId) || doc.formatId === MESSAGE_PAGE.id))
  const read = (await Promise.all(wanted.map(async ({ id }) => (id === activeDocument?.id ? activeDocument : readDocument(id).catch(() => undefined))))).filter((doc) => doc !== undefined && doc !== null)
  const posts = read.filter(({ formatId }) => placeOf(formatId))
  const { slideSheets } = await import('./slidesFile')
  const of = await slideSheets(activeDocument && !posts.includes(activeDocument) ? [...posts, activeDocument] : posts, activeProject, language)
  const { filmsToShoot } = await import('./filmsFile')
  const films = await filmsToShoot(posts, activeProject, language, pace)
  if (posts.length === 0) return { files: made, why: { ...films.why, [CALENDAR_FILE]: 'No posts yet.' }, of }
  const ideas = read.filter(({ formatId }) => formatId === MESSAGE_PAGE.id).flatMap(ideasIn)
  made[CALENDAR_FILE] = calendarCsv(posts, ideas, language.code.startsWith('ar'))
  return { files: { ...made, ...films.files }, ...(films.why && { why: films.why }), of }
}
