/**
 * THE TAKES OF A JOKE'S LINES (ADR 0262 SU-1), all of them to read: the one that is told is ticked, and a
 * press on another tells it. A line whose words were cut from the page is here with its takes, and Put back.
 *
 * Precedent: `reference/patterns/a-take-on-a-line.md`.
 */
import { useEffect, useRef } from 'react'
import { linesGone, type LineWithTakes } from '@katib/core/lineTakes'
import type { NightOfPart } from '@katib/core/nights'
import type { Section, StudioDocument } from '@katib/core'
import { cn, Words } from '@katib/ui'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { CheckIcon, CloseSmallIcon } from '@/shared/icons'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { useType, type TypeRowProps } from '../typeParts'
import { takeNights } from '../gigs/NightsCard'
import { useNights } from '../gigs/useNights'
import { addTake, HEADING, linesOfPart, putBack, removeTake, tell, whyNoTake } from './lines'
import './jokes.css'

const NO_WORDS = 'No words'

export function LineTakesCard({ section, push }: TypeRowProps) {
  const type = useType()
  const edits = useWrites()
  const { of } = useNights()
  if (!section || !type) return null
  const { acts } = type
  const nights = of.get(section.id) ?? []
  const lines = linesOfPart(section)
  if (push) {
    return lines.map((line) => (
      <ListGroup key={line.id} heading={line.onPage ? HEADING : 'Not on the page'}>
        {line.takes.map(({ id, words, told }) => (
          <ListRow
            key={id}
            title={words.trim() || NO_WORDS}
            titleWraps
            detail={takeNights(nights, id) || undefined}
            checked={told && line.onPage}
            checkAt="leading"
            writes
            onPress={line.onPage ? () => tell(acts, line, id) : undefined}
            trailing={<Delete line={line} take={id} />}
          />
        ))}
        {line.onPage ? null : <ListRow title="Put back" tone="act" writes onPress={() => putBack(acts, line)} />}
      </ListGroup>
    ))
  }
  return (
    <section className="ed-insp-card" aria-label={HEADING}>
      <div className="lt-head">
        <h3 className="w-card-title ed-insp-card-title">{HEADING}</h3>
        {/* The words are asked for at the press: the page does not draw again for a selection. */}
        <button
          type="button"
          className="ed-control"
          onMouseDown={(event) => event.preventDefault()}
          {...edits.press(() => {
            const why = whyNoTake(acts)
            if (why) acts.studio().showNotice(infoNotice(why))
            else addTake(acts)
          })}
        >
          Add take
        </button>
      </div>
      {lines.map((line) => (
        <Line key={line.id} line={line} nights={nights} />
      ))}
    </section>
  )
}

function Line({ line, nights }: { line: LineWithTakes; nights: readonly NightOfPart[] }) {
  const { acts } = useType()!
  const edits = useWrites()
  return (
    <div className="lt-group">
      {line.onPage ? null : <h4 className="w-label lt-off">Not on the page</h4>}
      <ul className="lt-list">
        {line.takes.map(({ id, words, told }) => {
          const when = takeNights(nights, id)
          return (
          <li key={id} className="lt-take">
            <button type="button" className="lt-tell" aria-pressed={told && line.onPage} {...(line.onPage ? edits.press(() => tell(acts, line, id)) : { disabled: true })}>
              <span className="lt-tick">{told && line.onPage ? <CheckIcon size={14} /> : null}</span>
              <span className="lt-said">
                <Words className={cn(!words.trim() && 'lt-none')}>{words.trim() || NO_WORDS}</Words>
                {when ? <span className="w-meta lt-when">{when}</span> : null}
              </span>
            </button>
            <Delete line={line} take={id} />
          </li>
          )
        })}
      </ul>
      {line.onPage ? null : (
        <button type="button" className="ed-control" {...edits.press(() => putBack(acts, line))}>
          Put back
        </button>
      )}
    </div>
  )
}

function Delete({ line, take }: { line: LineWithTakes; take: string }) {
  const { acts } = useType()!
  const edits = useWrites()
  return (
    <Tooltip label="Delete take">
      <button type="button" className="lt-delete" aria-label="Delete take" {...edits.press(() => removeTake(acts, line, take))}>
        <CloseSmallIcon />
      </button>
    </Tooltip>
  )
}

/** A line whose words went from the page while the writer wrote, said once, with the takes it had. */
export function LinesGone() {
  const { activeDocument, showNotice, takes } = useStudio()
  const before = useRef<{ page: StudioDocument; takes: typeof takes } | null>(null)
  useEffect(() => {
    const was = before.current
    before.current = activeDocument && { page: activeDocument, takes }
    // Another take of the whole joke has its own words, and nobody cut these.
    if (!activeDocument || was?.page.id !== activeDocument.id || was.page === activeDocument || was.takes !== takes) return
    const had = new Map<string, Section>(was.page.sections.map((section) => [section.id, section]))
    for (const section of activeDocument.sections) {
      const old = had.get(section.id)
      const [gone] = old && old !== section ? linesGone(old, section) : []
      if (!gone) continue
      const others = gone.takes.length
      showNotice(infoNotice(`The line you cut has ${others} takes. They stay with the joke.`))
      return
    }
  }, [activeDocument, takes, showNotice])
  return null
}
