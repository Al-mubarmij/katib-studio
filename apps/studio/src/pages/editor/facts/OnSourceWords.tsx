/**
 * THE WORDS SELECTED IN A SOURCE, KEPT AS A FACT or given to one as its proof (ADR 0259 point 5), beside the
 * source's own two acts. Where the writer came from a fact to find its proof, that fact is offered by name.
 *
 * Precedent: `reference/patterns/acting-on-words-selected-in-a-source.md`, with the words of
 * `reference/patterns/a-fact-and-its-places.md`.
 */
import type { MaterialItem } from '@katib/core'
import { factsOf, nameOfFact } from '@katib/core/projectFacts'
import { useStudio } from '@/features/session/StudioProvider'
import { useWrites, writesUnder } from '@/shared/projectLimit'
import { Bidi } from '@katib/ui'
import { useType } from '../typeParts'
import { MenuButton } from '../typeViews/MenuButton'
import { keepPassage, proveFact } from './factActs'
import { useWaitingProof, waitForProof } from './waitingProof'

export function OnSourceWords({ material, start, end, onDone }: { material: MaterialItem; start: number; end: number; onDone: () => void }) {
  const studio = useStudio()
  const acts = useType()?.acts
  const role = useWrites().limit
  const edits = writesUnder(role ?? studio.pagesLimit?.() ?? null)
  const waiting = useWaitingProof()
  const facts = factsOf(studio.activeProject)
  const wanted = facts.find(({ id }) => id === waiting)
  if (!acts) return null
  const prove = (id: string) => {
    waitForProof(null)
    proveFact(studio, acts, id, material, start, end)
    onDone()
  }
  const name = wanted ? nameOfFact(wanted) || 'Untitled' : ''
  if (wanted)
    return (
      <button type="button" className="ed-control ed-control--accent" {...edits.press(() => prove(wanted.id))}>
        Proof of “<Bidi>{name}</Bidi>”
      </button>
    )
  return (
    <>
      <button
        type="button"
        className="ed-control"
        {...edits.press(() => {
          keepPassage(studio, acts, material, start, end)
          onDone()
        })}
      >
        Keep as a fact
      </button>
      {facts.length > 0 ? (
        <MenuButton name="Proof of" items={() => facts.map((fact) => ({ kind: 'action', id: fact.id, label: nameOfFact(fact) || 'Untitled', run: () => prove(fact.id) }))}>
          Proof of…
        </MenuButton>
      ) : null}
    </>
  )
}
