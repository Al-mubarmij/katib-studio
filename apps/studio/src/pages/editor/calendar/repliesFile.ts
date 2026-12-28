/**
 * THE REPLIES AS THEY GO OUT (ADR 0258 point 18): the file in the folder and the page behind a link are
 * made of one reading of the project's Replies pages, and the spreadsheet of the same.
 */
import { handoffNoteOf, toCsv, type Project, type PublishLanguage, type StudioDocument } from '@katib/core'
import type { Replies } from '@katib/core/replies'
import { asItGoesOut, postText } from './asPasted'
import { sheetNumerals } from './sheetWords'

type Holder = Pick<Project, 'title' | 'metadata'> | null

export function repliesOf(pages: readonly StudioDocument[], project: Holder, language: PublishLanguage): Replies {
  return {
    project: project?.title.trim() ?? '',
    language,
    numerals: sheetNumerals(project, language.dir === 'rtl'),
    replies: pages.flatMap((page) => {
      const out = asItGoesOut(page, project)
      return out.sections.flatMap((section) => {
        const wordings = postText(out, section).split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean)
        const [title, notes] = [section.title.trim(), handoffNoteOf(section).trim()]
        return title || notes || wordings.length > 0 ? [{ id: section.id, title, wordings, notes }] : []
      })
    }),
  }
}

const HEADS = { en: ['What people write', 'Reply', 'Notes'], ar: ['ما يكتبه الناس', 'الرد', 'ملاحظات'] }

/** A row to a wording. */
export const repliesCsv = ({ replies, language }: Replies): string =>
  toCsv([language.dir === 'rtl' ? HEADS.ar : HEADS.en, ...replies.flatMap(({ title, wordings, notes }) => (wordings.length > 0 ? wordings : ['']).map((text) => [title, text, notes]))])
