/**
 * What the podcast draws on the page itself: each part's length (`PartCard.tsx`), its sound cue
 * (`soundCue.tsx`), an interview's question numbers (`questionNumbers.ts`), and in the template the
 * place of the episode.
 *
 * In the template, "The episode" is a place and not a part to write in: it stands between two
 * rules in the quieter ink, takes no caret and has no tools of its own. It moves by the tree and the Outline as any part does, and it cannot be
 * removed (`SectionSlot.stays`).
 */
import { Decoration } from 'prosemirror-view'
import { EPISODE_PLACE } from '@katib/core/episodeBirth'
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

/** What several parts of the type put on the page, as one: every drawing, and the one heading and
 *  small line there is. */
function together(...all: readonly (TypeOnPage | null)[]): TypeOnPage | null {
  const parts = all.filter((part) => part !== null)
  if (parts.length === 0) return null
  return {
    ...(Object.assign({}, ...parts) as TypeOnPage),
    key: parts.map(({ key }) => key).join(' '),
    draw: (state) => parts.flatMap(({ draw }) => draw?.(state) ?? []),
  }
}

export const page: NonNullable<TypeParts['page']> = (read) => together(partsPage(read), episodePlace(read), cuesPage(read), questionNumbers(read))
