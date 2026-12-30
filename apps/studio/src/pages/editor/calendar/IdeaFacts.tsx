/** What the Inspector shows while Same idea is up: the idea's own words in the Message, and the way there.
 *
 *  Precedent: `reference/patterns/one-idea-on-several-platforms.md`. */
import { useId } from 'react'
import { Words } from '@katib/ui'
import { useType } from '../typeParts'
import { useIdea } from './useIdea'

export function IdeaFacts() {
  const { idea, pillar } = useIdea()
  const acts = useType()?.acts
  const id = useId()
  if (!pillar) return null
  const words = pillar.section.body.trim()
  return (
    <section className="ed-insp-card" aria-labelledby={id}>
      <Words as="h3" id={id} className="w-card-title ed-insp-card-title">
        {idea}
      </Words>
      {words ? (
        <Words as="p" className="w-body-sm w-cut cal-words">
          {words}
        </Words>
      ) : null}
      <button type="button" className="ed-control ed-control--accent" onClick={() => acts?.goToSection(pillar.page, pillar.section.id)}>
        Open
      </button>
    </section>
  )
}
