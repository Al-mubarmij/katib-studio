/**
 * WORDS WITH A LAST DAY, HANDED OVER (ADR 0259 point 8): both wordings and the day or hour, in the note that goes
 * out with their part (ADR 0195), so the pages, the strings, Word and print all have them where whoever puts
 * the words up already reads what they need. In a type with no such note, they are all there is of it. A page that
 * has gone out has nothing left to put back.
 */
import { formatChromeTemplate, handoffNoteOf, isolateAuto, localizeDigits, type StudioDocument } from '@katib/core'
import type { OutUntil } from '@katib/core/handOver'
import { dayWordsIn, type DayWords } from '@katib/core/posts'
import { untilsByPart } from '@katib/core/untilsOut'
import { formatFor, publishChromeFor, publishLanguageFor } from '@katib/packs'
import { endsWords } from './outWords'

export interface SectionNote {
  label: string
}

/** "Until Tuesday, March 16, 12:00: “this week”. After: “next week”." */
export function untilIn(languageCode: string, days: DayWords): (until: OutUntil) => string {
  const { until: say } = publishChromeFor(languageCode)
  const language = publishLanguageFor(languageCode)
  return ({ ends, now, words }) => formatChromeTemplate(now.trim() ? say.template : say.afterTemplate, { day: isolateAuto(localizeDigits(endsWords(ends, days), language)), now: isolateAuto(now), words: isolateAuto(words) })
}

export function withUntilNotes(doc: StudioDocument, project: Parameters<typeof dayWordsIn>[1], languageCode: string, sectionNote: SectionNote | undefined): { document: StudioDocument; sectionNote?: SectionNote } {
  const untils = untilsByPart(doc, formatFor(doc.formatId))
  if (untils.size === 0) return { document: doc, ...(sectionNote && { sectionNote }) }
  const say = untilIn(languageCode, dayWordsIn(languageCode, project))
  return {
    document: {
      ...doc,
      sections: doc.sections.map((section) => {
        const own = untils.get(section.id) ?? []
        if (own.length === 0 && sectionNote) return section
        const { handoffNote: _before, ...rest } = section
        const note = [sectionNote ? handoffNoteOf(section).trim() : '', ...own.map(({ ends, stands, words }) => say({ ends, now: stands, words }))].filter(Boolean).join('\n\n')
        return note ? { ...rest, handoffNote: note } : rest
      }),
    },
    sectionNote: sectionNote ?? { label: publishChromeFor(languageCode).until.noteHeader },
  }
}
