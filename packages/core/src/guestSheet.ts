/**
 * Katib core: THE SHEET A GUEST IS SENT (ADR 0238 P-2b; `reference/patterns/a-guests-sheet.md`): the
 * show, the episode, what they will talk about, and what every guest of the show is told.
 *
 * It is made from the episode each time and never kept. WHAT IS ON IT IS NAMED HERE, FIELD BY FIELD,
 * and everything else an episode holds stays off by not being named: the questions, the notes, the
 * reads, the breaks, the cues, the comments and the guest's own page. Of a topic only its title is
 * read, and of the template only the part that is for the guest. `guestSheet.test.ts` puts a word in
 * every field there is and looks for it in every form of the sheet.
 *
 * A topic with no title is left out: the sheet is a list of titles, and this one has nothing to say
 * yet. It goes on as soon as it is named, unless its tick is off.
 *
 * The sheet on the screen reads `GuestSheet`; the printed page, the Word file and the page that is
 * sent are the same blocks (`guestSheetBlocks`), so no two of them can say another thing.
 *
 * Pure. Fetched with the sheet, never at the start (ADR 0129).
 */
import { isolateAuto } from './bidiIsolate'
import type { Section, StudioDocument } from './document'
import { FOR_GUEST } from './guests'
import { blockDirection, bodyParagraphRuns, escapeHtml, inlineMarkStyle, runsToHtml, type ManuscriptBlock, type ManuscriptBlockKind } from './export'
import { langAttr } from './deliveredWords'
import type { Project } from './project'
import { paragraphDirectionsOf, paragraphSpanAt } from './paragraphDirection'
import { deliverySectionTitle, type PublishLanguage } from './publishChrome'
import { inShownNumerals, outgoingOf } from './shownNumerals'
import { marksOf } from './textMarks'
import type { Format } from './types'

/** Is this topic named on the sheet? */
export const onSheet = ({ offSheet }: Pick<Section, 'offSheet'>): boolean => offSheet !== true

/** Put a topic on the sheet or take it off. */
export function setOnSheet(doc: StudioDocument, sectionId: string, on: boolean): StudioDocument {
  const section = doc.sections.find(({ id }) => id === sectionId)
  if (!section || onSheet(section) === on) return doc
  const { offSheet: _was, ...rest } = section
  return { ...doc, sections: doc.sections.map((held) => (held === section ? (on ? rest : { ...rest, offSheet: true }) : held)) }
}

/** The parts of an episode its guest is told of, in order. */
export function topicsOf(doc: Pick<StudioDocument, 'sections'>, format: Format | null | undefined): Section[] {
  const roles = new Set(format?.structureTemplate.flatMap(({ role, toGuest }) => (toGuest ? [role] : [])))
  return doc.sections.filter(({ role }) => role !== undefined && roles.has(role))
}

export interface GuestSheet {
  show: string
  episode: string
  topics: { id: string; title: string }[]
  /** What every guest is told, in the template's own paragraphs. */
  told: Pick<Section, 'body' | 'marks' | 'paragraphDirections'> | null
  language: { code: string; dir: 'ltr' | 'rtl' }
}

export interface GuestSheetInput {
  project: Pick<Project, 'title' | 'metadata'> | null
  episode: StudioDocument
  format: Format | null | undefined
  /** What every episode of the show has; none where the show has no template. */
  template?: StudioDocument | null
  language: GuestSheet['language']
}

export function guestSheet({ project, episode, format, template, language }: GuestSheetInput): GuestSheet {
  const told = template?.sections.find(({ role }) => role === FOR_GUEST)
  // The page that goes out and nothing else of either document, with its numbers as the project
  // chose, as every file's are (ADR 0257 VD-19).
  const { title, sections } = inShownNumerals(
    {
      ...{ id: episode.id, formatId: episode.formatId, status: episode.status, notes: '', createdAt: episode.createdAt, updatedAt: episode.updatedAt },
      title: episode.title,
      sections: [
        ...topicsOf(episode, format)
          .filter((topic) => onSheet(topic) && topic.title.trim() !== '')
          .map((topic) => ({ id: topic.id, title: deliverySectionTitle(topic, format, language as PublishLanguage).trim(), body: '' })),
        { id: FOR_GUEST, title: project?.title ?? '', body: told?.body ?? '', ...(told?.marks && { marks: told.marks }), ...(told?.paragraphDirections && { paragraphDirections: told.paragraphDirections }) },
      ],
    },
    outgoingOf(project).numerals,
  )
  const last = sections.at(-1)!
  return { show: last.title.trim(), episode: title.trim(), topics: sections.slice(0, -1).map(({ id, title }) => ({ id, title })), told: last.body.trim() ? last : null, language }
}

export const isGuestSheetEmpty = ({ topics, told }: GuestSheet): boolean => topics.length === 0 && told === null

/** The template's paragraphs, each with the formatting and the way it runs there. */
export function toldBlocks({ told, language }: Pick<GuestSheet, 'told' | 'language'>): ManuscriptBlock[] {
  if (!told) return []
  const set = paragraphDirectionsOf(told)
  return bodyParagraphRuns(told.body, marksOf(told))
    .filter(({ text }) => text.trim() !== '')
    .map(({ text, runs, start }) => {
      const span = paragraphSpanAt(set, start)
      return { kind: 'paragraph', text, runs, rtl: blockDirection(language.dir === 'rtl', text, span?.dir) === 'rtl', ...(span?.lang && { lang: span.lang }) }
    })
}

/** The sheet for paper and for Word. Every name and title starts on the sheet's own side and reads
 *  its own way there. */
export function guestSheetBlocks(sheet: GuestSheet): ManuscriptBlock[] {
  const rtl = sheet.language.dir === 'rtl'
  const line = (kind: ManuscriptBlockKind, words: string): ManuscriptBlock[] => {
    if (!words) return []
    const text = blockDirection(rtl, words) === sheet.language.dir ? words : isolateAuto(words)
    return [{ kind, text, runs: [{ text, marks: [] }], rtl }]
  }
  return [...line('note', sheet.show), ...line('title', sheet.episode), ...sheet.topics.flatMap(({ title }) => line('section-title', title)), ...toldBlocks(sheet)]
}

/** The sheet as a page anybody can open. Words in a topic can be commented on where it is sent as a
 *  link (ADR 0235): that page reads `data-section-id` and the words in its `pre.script`. */
export function guestSheetHtml(sheet: GuestSheet): string {
  const { language } = sheet
  const attrs = (words: string) => ` dir="${blockDirection(language.dir === 'rtl', words)}"${langAttr(words, language.code)}`
  const words = (text: string) => `<bdi${attrs(text)}>${escapeHtml(text)}</bdi>`
  return [
    '<!doctype html>',
    `<html lang="${language.code}"${language.dir === 'rtl' ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(sheet.episode || sheet.show)}</title>`,
    '<style>',
    'body{font:17px/1.6 system-ui,sans-serif;margin:2.5rem auto;max-width:36rem;padding:0 1.25rem;color:#1a1a1a;background:#fff;overflow-wrap:anywhere}',
    'h1{font-size:1.75rem;line-height:1.3;margin:0 0 1.5rem}',
    '.show{color:#555;margin:0}',
    'section{border-top:1px solid #ddd;padding:.75rem 0}',
    'section:last-of-type{border-bottom:1px solid #ddd;margin-bottom:1.5rem}',
    'pre{font:inherit;margin:0;white-space:pre-wrap;text-align:start}',
    '.told{margin:0 0 .75rem}',
    '</style>',
    '</head>',
    '<body>',
    ...(sheet.show ? [`<p class="show">${words(sheet.show)}</p>`] : []),
    `<h1>${words(sheet.episode)}</h1>`,
    ...sheet.topics.map(({ id, title }) => `<section data-section-id="${escapeHtml(id)}"><pre class="script" role="heading" aria-level="2">${words(title)}</pre></section>`),
    ...toldBlocks(sheet).map(({ runs, rtl, text, lang }) => `<p class="told" dir="${rtl ? 'rtl' : 'ltr'}"${langAttr(text, language.code, lang)}>${runsToHtml(runs, inlineMarkStyle).replace(/\n/g, '<br>')}</p>`),
    '</body>',
    '</html>',
    '',
  ].join('\n')
}
