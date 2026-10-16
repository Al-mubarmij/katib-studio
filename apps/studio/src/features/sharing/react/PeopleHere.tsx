/**
 * WHO IS HERE (S-6b; ADR 0236 §1.4, the checkpoint's screen 8) — the faces of everyone else
 * in the open shared project, at the top right of the editor just before Share, each name on
 * hover; pressing a face goes to the document and the place that person is in. Nothing for
 * the writer's own project, or while nobody else is here.
 *
 * Precedent: Google Docs' and Figma's faces at the top right of the document, and Figma's
 * press-a-face-to-go-there (`reference/shared-projects-grounding-2026-09-23.md` part A §4).
 * A face is the account corner's own initial in a circle (`account.css`), ringed in the
 * person's caret colour, so a face and its caret on the page read as one person. Someone in by
 * the link alone shows as their animal, named "Anonymous Panda" (S-13; Docs,
 * `a-link-visitor-without-an-account.md` rows 6 and 7). The faces load with the first one
 * (`AppShell.tsx`), animals and all, so a writer alone downloads none of it.
 */
import { initialOf } from '@/features/account/initialOf'
import { useStudio } from '@/features/session/StudioProvider'
import { AnimalIcon } from '@/shared/animalIcons'
import { Tooltip } from '@/shared/Tooltip'

export function PeopleHere() {
  const { livePeople, goToPerson } = useStudio()
  if (livePeople.length === 0) return null
  return (
    <ul className="people-here" aria-label="People here">
      {livePeople.map((person) => (
        <li key={person.userId}>
          <Tooltip label={person.name}>
            <button
              type="button"
              className="acct-avatar people-face"
              data-color-index={person.color}
              aria-label={person.name}
              onClick={() => goToPerson(person.id)}
            >
              {person.animal ? <AnimalIcon animal={person.animal} /> : initialOf(person.name)}
            </button>
          </Tooltip>
        </li>
      ))}
    </ul>
  )
}
