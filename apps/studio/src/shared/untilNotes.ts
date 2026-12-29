/**
 * WORDS WITH A LAST DAY, HANDED OVER (ADR 0259 point 8): both wordings and the day or hour, in the note that goes
 * out with their part (ADR 0195), so the deck, the keyed strings, Word and print all have them where whoever puts
 * the words up already reads what they need. In a type with no such note, they are all there is of it. A page that
 * has gone out has nothing left to put back.
 */
import { formatChromeTemplate, handoffNoteOf, isolateAuto, type StudioDocument } from '@katib/core'
import { untilsOf } from '@katib/core/lastDay'
import { dayWordsIn } from '@katib/core/posts'
import { publishChromeFor } from '@katib/packs'
import { endsWords, stageIn } from './outWords'

export interface SectionNote {
  label: string
}

export function withUntilNotes(doc: StudioDocument, project: Parameters<typeof dayWordsIn>[1], languageCode: string, sectionNote: SectionNote | undefined): { document: StudioDocument; sectionNote?: SectionNote } {
  const untils = stageIn(doc)?.out ? [] : untilsOf(doc)
  if (untils.length === 0) return { document: doc, ...(sectionNote && { sectionNote }) }
  const { copyStrings } = publishChromeFor(languageCode)
  const days = dayWordsIn(languageCode, project)
  const [first] = doc.sections
  return {
    document: {
      ...doc,
      sections: doc.sections.map((section) => {
        const own = untils.filter(({ sectionId = first!.id }) => sectionId === section.id)
        if (own.length === 0 && sectionNote) return section
        const { handoffNote: _before, ...rest } = section
        const said = own.map(({ stands, words, ends }) =>
          formatChromeTemplate(stands.trim() ? copyStrings.untilTemplate : copyStrings.afterTemplate, { day: isolateAuto(endsWords(ends, days)), now: isolateAuto(stands), words: isolateAuto(words) }),
        )
        const note = [sectionNote ? handoffNoteOf(section).trim() : '', ...said].filter(Boolean).join('\n')
        return note ? { ...rest, handoffNote: note } : rest
      }),
    },
    sectionNote: sectionNote ?? { label: copyStrings.noteHeader },
  }
}
