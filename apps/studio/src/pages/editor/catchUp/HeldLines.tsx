/**
 * WORDS WITH A LAST DAY IN CATCH UP (ADR 0259 point 8): Put back at the end of their line once the day is over,
 * and, where the place was written again since, Keep beside it; the places themselves, each of which is gone to
 * by a press; and their day, which can be another for all of them.
 *
 * Precedent: `reference/patterns/words-with-a-last-day.md`.
 */
import { useId } from 'react'
import { autoDir, cn, Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { keep, putBack, setUntil, type OnPage } from '../until/untilActs'
import { useUntilFields } from '../until/UntilControl'
import { Row } from '../typeViews/facts'
import { endsWords } from '@/shared/outWords'
import { isAgain, type HeldUntil } from './caught'
import { useLineActs, type Held } from './catchUpLines'
import { titleOf } from './catchUpWords'
import { useDays } from './useDays'

const onPages = (held: readonly HeldUntil[]): OnPage[] =>
  [...new Set(held.map(({ page }) => page))].map((page) => ({ page, untils: held.flatMap((one) => (one.page === page ? [one.until] : [])) }))

export function HeldActs({ of: { held, over }, className }: { of: Held; className?: string }) {
  const studio = useStudio()
  const edits = useWrites()
  if (!over) return null
  return (
    <span className={cn('cu-held-acts', className)}>
      <button type="button" className="ed-control" {...edits.press(() => void putBack(studio, onPages(held)))}>
        Put back
      </button>
      {held.some(isAgain) ? (
        <button type="button" className="ed-control" {...edits.press(() => void keep(studio, onPages(held)))}>
          Keep
        </button>
      ) : null}
    </span>
  )
}

const lineIn = ({ page, until: { stands, path, sectionId, start, end } }: HeldUntil): string => {
  if (path.at(-1) !== 'body') return stands
  const body = page.sections.find(({ id }) => id === sectionId)?.body ?? ''
  const after = body.indexOf('\n', end)
  return body.slice(body.lastIndexOf('\n', start - 1) + 1, after === -1 ? undefined : after).trim() || stands
}

/** On a phone, under the line they are counted in. */
export function PhoneHeld({ held }: { held: readonly HeldUntil[] }) {
  const { goToHeld } = useLineActs()
  return held.map((one) => <ListRow key={one.until.id} className="cu-place" title={lineIn(one) || titleOf(one.page)} titleWraps detail={titleOf(one.page)} chevron onPress={() => goToHeld(one)} />)
}

/** In the Inspector. */
export function HeldFacts({ of }: { of: Held }) {
  const studio = useStudio()
  const { days } = useDays()
  const { goToHeld } = useLineActs()
  const id = useId()
  const { held } = of
  const { ends } = held[0]!.until
  const fields = useUntilFields(id, { value: ends, words: days, onChange: (next) => next !== null && next !== ends && void setUntil(studio, onPages(held), next, endsWords(next, days)) })
  return (
    <>
      <Row label="Until" htmlFor={`${id}-day`}>
        {fields.day}
      </Row>
      <Row label="Hour" htmlFor={`${id}-hour`}>
        {fields.hour}
      </Row>
      <ul className="cu-places">
        {held.map((one) => (
          <li key={one.until.id}>
            <button type="button" className="cu-place-go" onClick={() => goToHeld(one)}>
              <span className="cu-place-words" {...autoDir(lineIn(one))}>
                {lineIn(one) || 'Taken out'}
              </span>
              <span className="w-meta">
                <Bidi>{titleOf(one.page)}</Bidi>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <HeldActs of={of} className="cu-acts" />
    </>
  )
}
