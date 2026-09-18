/**
 * The people here (ADR 0235, T1-4) — a colour swatch AND the typed name, never colour
 * alone. One implementation shared by the writer's own window (`CoWritingWindow.tsx`)
 * and the guest's strip (`GuestPeopleStrip.tsx`), so presence reads the same way on
 * both sides of the same session rather than being composed twice.
 *
 * The swatch carries `data-color-index` — the same attribute and the same five-colour
 * mapping `carets.ts`'s decorations use (`cowriting.css`) — so a peer's dot beside their
 * name is the same colour as their caret on the page.
 *
 * Precedent: Google Docs' own avatar row, cited in
 * `research/a-link-that-lets-a-guest-work.md` §4 ("What the guest sees of the owner and
 * other participants is, in every product checked, symmetric with what they show of
 * themselves").
 */
import type { CoWritingPerson } from '../session'

export function PeopleList({ people }: { people: readonly CoWritingPerson[] }) {
  return (
    <ul className="cowriting-people" aria-label="The people here">
      {people.map((who) => (
        <li key={who.peer} className="cowriting-person">
          <span
            className="cowriting-swatch"
            data-color-index={who.colorIndex}
            aria-hidden="true"
          />
          <span className="w-value">{who.isYou ? `${who.name} (you)` : who.name}</span>
        </li>
      ))}
    </ul>
  )
}
