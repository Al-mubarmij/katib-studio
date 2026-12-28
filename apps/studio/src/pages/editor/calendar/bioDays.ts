/** After a bio's title, the day its words are used from (ADR 0258 point 17): "from 14 March". */
import { isolateAuto } from '@katib/core'
import { dayWordsIn, fromOf } from '@katib/core/posts'
import { bioOf } from '@katib/packs/posts'
import { speaksTheInterface } from '../canvas/sectionTools'
import type { TypeOnPage, TypeParts } from '../typeParts'

export const bioDays: NonNullable<TypeParts['page']> = ({ document: piece, language, project }): TypeOnPage | null => {
  if (!piece.sections.some(({ role }) => bioOf(role))) return null
  const words = dayWordsIn(language, project)
  const said = new Map(piece.sections.flatMap((section) => (bioOf(section.role) && fromOf(section) ? [[section.id, words.short(fromOf(section)!)]] : [])))
  return {
    key: [...said].join('|'),
    heading: (sectionId) => {
      const line = said.get(sectionId)
      if (!line) return null
      return {
        key: line,
        build: () => {
          const note = document.createElement('bdi')
          note.className = 'w-meta pc-heading-note'
          note.dir = 'ltr'
          // The day by itself, which an Arabic project has in Arabic.
          const day = document.createElement('bdi')
          day.textContent = line
          note.append('from ', day)
          speaksTheInterface(note)
          return note
        },
      }
    },
    smallLine: (sectionId) => (said.has(sectionId) ? `from ${isolateAuto(said.get(sectionId)!)}` : null),
  }
}
