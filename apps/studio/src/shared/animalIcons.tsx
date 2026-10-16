/**
 * THE ANIMALS A LINK VISITOR SHOWS AS (S-13): the face of someone in a shared project by its
 * link alone, in place of the initial (`a-link-visitor-without-an-account.md` row 6; Docs and
 * Canva draw "an animal illustration, rather than their initials or photo"). The studio's one
 * icon set (`icons.tsx`), in its form, kept in a file of its own that loads with the faces
 * (`PeopleHere.tsx`), so no writer downloads them at start.
 *
 * Each is lucide-static 1.57.0's own glyph (ISC), its path data as published: the four of
 * Google's animals that Lucide draws (`research/lucide-animal-glyphs.md`).
 */
import type { AnonymousAnimal } from '@katib/core/sharedProject/frames'
import { DEFAULT_ICON_SIZE, STROKE, type IconProps } from '@/shared/icons'

const PATHS: Record<AnonymousAnimal, readonly string[]> = {
  panda: [
    'M11.25 17.25h1.5L12 18z',
    'm15 12 2 2',
    'M17.902 6.599a8 8 0 0 0-.5-.5',
    'M2 14.5C2 19.47 6.48 22 12 22s10-2.53 10-7.5a10 10 0 0 0-1.3-4.83 4.5 4.5 0 1 0-7.05-5.5 8 8 0 0 0-3.3 0 4.5 4.5 0 1 0-7.04 5.5A10 10 0 0 0 2 14.5',
    'M6.099 6.599a8 8 0 0 1 .5-.5',
    'm9 12-2 2',
  ],
  rabbit: [
    'M13 16a3 3 0 0 1 2.24 5',
    'M18 12h.01',
    'M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3',
    'M20 8.54V4a2 2 0 1 0-4 0v3',
    'M7.612 12.524a3 3 0 1 0-1.6 4.3',
  ],
  squirrel: [
    'M15.236 22a3 3 0 0 0-2.2-5',
    'M16 20a3 3 0 0 1 3-3h1a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4V4',
    'M18 13h.01',
    'M18 6a4 4 0 0 0-4 4 7 7 0 0 0-7 7c0-5 4-5 4-10.5a4.5 4.5 0 1 0-9 0 2.5 2.5 0 0 0 5 0C7 10 3 11 3 17c0 2.8 2.2 5 5 5h10',
  ],
  turtle: [
    'm12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4h4Z',
    'M4.82 7.9 8 10',
    'M15.18 7.9 12 10',
    'M16.93 10H20a2 2 0 0 1 0 4H2',
  ],
}

export function AnimalIcon({ animal, className, size = DEFAULT_ICON_SIZE }: IconProps & { animal: AnonymousAnimal }) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="2" className={className} width={size} height={size} {...STROKE}>
      {PATHS[animal].map((d) => (
        <path key={d} d={d} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  )
}
