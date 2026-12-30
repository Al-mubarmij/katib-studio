/**
 * WHAT A PODCAST PUTS IN AN EPISODE'S FOLDER ITSELF (ADR 0238 P-3c): the sheet its guest is sent,
 * as a page and in Word, its chapters in the three files of `core/chapterFiles.ts`, and the show's own pages that stay with the writer, its template and the
 * guest's. Each page is read from its last save, as every document that is not open is.
 *
 * The sheet is what `core/guestSheet.ts` puts on it, so nothing here can add to it. It is made
 * where the episode has a guest, and the chapters once their times are the finished file's; the working notes are the writer's, and nothing is held off them.
 */
import { withDeliveryTitles, withPublishedTitles, type StudioDocument } from '@katib/core'
import { chaptersJson, chaptersPodlove, chaptersText } from '@katib/core/chapterFiles'
import { guestSheet, guestSheetBlocks, guestSheetHtml, isGuestSheetEmpty } from '@katib/core/guestSheet'
import { toMarkdown } from '@katib/core/textExports'
import { formatFor } from '@katib/packs'
import type { TypeParts } from '../typeParts'
import { guestsOn, showGuests } from './guest'
import { templateOf } from './startEpisode'
import { NOT_READY } from './show'

const SHEET = ['publish.guests-sheet-html', 'publish.guests-sheet-docx'] as const
const written = ({ sections }: StudioDocument) => sections.some(({ body }) => body.trim() !== '')

export const files: NonNullable<TypeParts['files']> = async ({ document: episode, language, research, studio }) => {
  const read = (id: string) => studio.readDocument(id).then((page) => page ?? null, () => null)
  const format = formatFor(episode.formatId)
  const named = withPublishedTitles(episode, format, language)
  const chapters = chaptersText(named, format)
  const why: Record<string, string> = chapters ? {} : { 'publish.chapters-text': NOT_READY }
  const row = templateOf(studio)
  const template = row ? await read(row.id) : null
  const guests = guestsOn(episode, showGuests(studio))
  const pages = (await Promise.all(guests.map(({ id }) => read(id)))).filter((page) => page !== null)
  const made: Record<string, string | Uint8Array> = {}
  if (chapters) {
    made['publish.chapters-text'] = chapters
    made['publish.chapters-json'] = chaptersJson(named, format, studio.activeProject?.title ?? '')
    made['publish.chapters-podlove'] = chaptersPodlove(named, format)
  }
  if (template && written(template)) made['publish.internal.template'] = toMarkdown(withDeliveryTitles(template, formatFor(template.formatId), language))
  const about = pages.filter((page) => written(page) || page.materials?.length)
  // Each guest's page, and what was read about them as the folder has an episode's research.
  if (about.length > 0) made['publish.internal.guest'] = about.map((page) => [toMarkdown(withDeliveryTitles(page, formatFor(page.formatId), language)), research(page)].filter(Boolean).join('\n')).join('\n')
  if (guests.length === 0) return { files: made, why: { ...why, [SHEET[0]]: 'Choose a guest for this episode first.' } }
  if (row && !template) return { files: made, why: { ...why, [SHEET[0]]: 'The episode template could not be read.' } }
  const sheet = guestSheet({ project: studio.activeProject, episode, format, template, language })
  if (isGuestSheetEmpty(sheet)) return { files: made, why }
  const { blocksDocxBytes } = await import('@/shared/exportDocx')
  made[SHEET[0]] = guestSheetHtml(sheet)
  made[SHEET[1]] = await blocksDocxBytes([sheet.show, sheet.episode].filter(Boolean).join(' '), guestSheetBlocks(sheet))
  return { files: made, why }
}
