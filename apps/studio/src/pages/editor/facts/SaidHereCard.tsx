/**
 * THE FACTS A PART SAYS, in the Inspector and a phone's Properties (ADR 0259 point 5): each by its name with
 * when only it is true, and a press goes to it. A passage the writer linked can be let go here.
 *
 * It is worked out once the writer has stopped for a moment and never as a key is pressed, for the one page
 * that is open.
 *
 * Precedent: `reference/patterns/a-fact-and-its-places.md`, in the Inspector's own card.
 */
import { useEffect, useState } from 'react'
import type { Section, StudioDocument } from '@katib/core'
import { factsOnPage, type FactPlace } from '@katib/core/factPlaces'
import { factsOf, nameOfFact, unlinkFact, wordingOf } from '@katib/core/projectFacts'
import { Bidi, sideOf, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { beforeItWent } from '@/shared/outWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { useType, type TypeRowProps } from '../typeParts'
import { OnlyIf } from './FactLine'
import { stateOf } from './useFacts'
import './facts.css'

/** How long the page is still before it is looked in. */
const STILL_FOR = 300

function useStill(page: StudioDocument): StudioDocument {
  const [still, setStill] = useState(page)
  useEffect(() => {
    if (still === page) return
    const wait = setTimeout(() => setStill(page), still.id === page.id ? STILL_FOR : 0)
    return () => clearTimeout(wait)
  }, [page, still])
  return still
}

export function SaidHereCard({ document: page, section, push }: TypeRowProps & { section: Section }) {
  const { activeProject, applyDocumentOperation } = useStudio()
  const showFact = useType()?.acts.showFact
  const edits = useWrites()
  const facts = factsOf(activeProject)
  const here = new Map<string, FactPlace[]>()
  const still = useStill(page)
  for (const place of factsOnPage(still, facts, beforeItWent(still, activeProject))) {
    // The facts of a moment ago: one that changed since is read again with the page.
    if (place.text.sectionId === section.id && facts.includes(place.fact)) here.set(place.fact.id, [...(here.get(place.fact.id) ?? []), place])
  }
  if (here.size === 0) return null
  const rows = [...here.values()].map((places) => {
    const { fact, language } = places[0]!
    const name = nameOfFact(fact)
    const old = places.find((place) => place.old && !place.ignored)
    const said = wordingOf(fact, language)
    return {
      fact,
      name,
      link: places.find(({ link }) => link)?.link,
      // What it says is its name where it has no other.
      says: said !== name && said,
      // What is to change here is said before anything else: a ruling against it, and words it had before.
      old: [fact.state === 'overruled' && places.some((place) => !place.ignored) && stateOf(fact, activeProject), old && 'Said as it was'].filter(Boolean).join(' · '),
    }
  })
  if (push)
    return (
      <ListGroup heading="Facts">
        {rows.map(({ fact, name, says, old }) => (
          <ListRow
            key={fact.id}
            className="fc-phone-row"
            title={name}
            detail={
              old || says || fact.condition ? (
                <>
                  {old ? <span className="fc-old fc-phone-old">{old}</span> : null}
                  {says ? <Words className="fc-says">{says}</Words> : null}
                  <OnlyIf condition={fact.condition} />
                </>
              ) : undefined
            }
            detailWraps
            chevron
            onPress={() => showFact?.(fact.id)}
          />
        ))}
      </ListGroup>
    )
  return (
    <section className="ed-insp-card" aria-label="Facts">
      <h3 className="w-card-title ed-insp-card-title">Facts</h3>
      <ul className="fc-here">
        {rows.map(({ fact, name, link, says, old }) => (
          <li key={fact.id} className="ed-insp-row">
            <button type="button" className="fc-here__go" dir={sideOf([name])} onClick={() => showFact?.(fact.id)}>
              <span className="w-value">
                <Bidi>{name}</Bidi>
              </span>
              {old ? <span className="w-meta fc-old">{old}</span> : null}
              {says ? <Words className="w-meta fc-says">{says}</Words> : null}
              <OnlyIf condition={fact.condition} />
            </button>
            {link ? (
              <button type="button" className="ed-control" {...edits.press(() => applyDocumentOperation((doc) => unlinkFact(doc, link)))}>
                Unlink
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
