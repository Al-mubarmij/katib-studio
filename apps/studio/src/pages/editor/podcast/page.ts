/**
 * What the podcast draws on the page itself: each part's length (`PartCard.tsx`), its sound cue
 * (`soundCue.tsx`), an interview's question numbers (`questionNumbers.ts`), and in the template the
 * place of the episode and the part every guest is told.
 *
 * In the template, "The episode" is a place and not a part to write in: it stands between two
 * rules in the quieter ink, takes no caret and has no tools of its own. It moves by the tree and the Outline as any part does, and it cannot be
 * removed (`SectionSlot.stays`).
 */
import { Decoration } from 'prosemirror-view'
import { EPISODE_PLACE } from '@katib/core/episodeBirth'
import { FOR_GUEST } from '@katib/core/guests'
import { speaksTheInterface } from '../canvas/sectionTools'
import type { TypeOnPage, TypeParts } from '../typeParts'
import { partsPage } from './PartCard'
import { questionNumbers } from './questionNumbers'
import { cuesPage } from './soundCue'
import { isTemplate } from './startEpisode'
import './podcast.css'

function episodePlace({ document, format }: Parameters<NonNullable<TypeParts['page']>>[0]): TypeOnPage | null {
  if (!isTemplate(format.id)) return null
  const place = document.sections.find(({ role }) => role === EPISODE_PLACE)?.id
  if (place === undefined) return null
  return {
    key: `place:${place}`,
    draw: ({ doc }) => {
      const found: Decoration[] = []
      doc.forEach((node, at) => {
        if (node.attrs.id === place) found.push(Decoration.node(at, at + node.nodeSize, { class: 'ep-place', contenteditable: 'false' }))
      })
      return found
    },
  }
}

/** After For the guest's title in the template: it goes on every guest's sheet, and is never said. */
const ON_THE_SHEET = 'On the guest’s sheet'
function toldToGuests({ document: piece, format }: Parameters<NonNullable<TypeParts['page']>>[0]): TypeOnPage | null {
  const told = isTemplate(format.id) ? piece.sections.find(({ role }) => role === FOR_GUEST)?.id : undefined
  if (told === undefined) return null
  return {
    key: `told:${told}`,
    heading: (sectionId) =>
      sectionId === told
        ? {
            key: ON_THE_SHEET,
            build: () => {
              const note = document.createElement('bdi')
              note.className = 'w-meta pc-heading-note'
              note.dir = 'ltr'
              note.textContent = ON_THE_SHEET
              speaksTheInterface(note)
              return note
            },
          }
        : null,
    smallLine: (sectionId) => (sectionId === told ? ON_THE_SHEET : null),
  }
}

function first<T>(parts: readonly TypeOnPage[], read: (part: TypeOnPage) => T | null | undefined): T | null {
  for (const part of parts) {
    const found = read(part)
    if (found) return found
  }
  return null
}

/** What several parts of the type put on the page, as one: every drawing, and for each part the
 *  heading's words and the small line of the first that has any. */
function together(...all: readonly (TypeOnPage | null)[]): TypeOnPage | null {
  const parts = all.filter((part) => part !== null)
  if (parts.length === 0) return null
  return {
    heading: (sectionId) => first(parts, (part) => part.heading?.(sectionId)),
    smallLine: (sectionId) => first(parts, (part) => part.smallLine?.(sectionId)),
    key: parts.map(({ key }) => key).join(' '),
    draw: (state) => parts.flatMap(({ draw }) => draw?.(state) ?? []),
  }
}

export const page: NonNullable<TypeParts['page']> = (read) => together(partsPage(read), toldToGuests(read), episodePlace(read), cuesPage(read), questionNumbers(read))
