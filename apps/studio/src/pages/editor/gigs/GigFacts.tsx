/** Beside a gig, in the Inspector and in a phone's Properties: when it was and which set; and for the row
 *  pressed, which take of the joke was told, how long it is, and the joke's other gigs. */
import { useId } from 'react'
import { lengthOfPart } from '@katib/core/lineUp'
import { formatLength, spokenWpm } from '@katib/core'
import { JOKES_FORMAT } from '@katib/packs/standUp'
import { Bidi } from '@katib/ui'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useWrites } from '@/shared/projectLimit'
import { DayField } from '../calendar/DayField'
import { jokeName } from '../jokes/jokeName'
import type { TypePage } from '../typeParts'
import { Row } from '../typeViews/facts'
import { MenuButton } from '../typeViews/MenuButton'
import { DAY_WORDS } from './dayWords'
import { NightsCard } from './NightsCard'
import { PhoneGigFacts } from './PhoneGig'
import { SamePlace } from './SamePlace'
import { SetSelect } from './SetSelect'
import { linesToTell, useGig, type GigRow, type OpenGig } from './useGig'
import './gig.css'

export function GigFacts({ push }: { push?: (page: TypePage) => void }) {
  const gig = useGig()
  const id = useId()
  if (!gig) return null
  if (push)
    return (
      <>
        <PhoneGigFacts gig={gig} />
        <div className="gg-phone-acts">
          <SamePlace gig={gig} />
        </div>
      </>
    )
  const { selected } = gig
  return (
    <div className="ed-insp">
      <section className="ed-insp-card" aria-label="Gig">
        <h3 className="w-card-title ed-insp-card-title">Gig</h3>
        <p className="w-row-title ed-insp-section-name">
          <Bidi>{gig.gig.title.trim() || 'Untitled gig'}</Bidi>
        </p>
        <Row label="Day" htmlFor={`${id}-day`}>
          <DayField id={`${id}-day`} value={gig.day} words={DAY_WORDS} onChange={gig.setDay} />
        </Row>
        <Row label="Set" htmlFor={`${id}-set`}>
          <SetSelect id={`${id}-set`} gig={gig} />
        </Row>
        <div className="gg-acts">
          <AddJoke gig={gig} />
          <SamePlace gig={gig} />
        </div>
      </section>
      {selected ? (
        <>
          <JokeCard key={selected.id} gig={gig} row={selected} />
          <NightsCard nights={gig.nights.of.get(selected.of) ?? []} here={gig.gig.id} />
        </>
      ) : null}
    </div>
  )
}

/** One she told that was not in the set, or one put back. */
function AddJoke({ gig }: { gig: OpenGig }) {
  const edits = useWrites()
  const others = gig.jokes.filter(({ id }) => !gig.has(id))
  if (others.length === 0) return null
  return (
    <MenuButton name="Add joke" items={() => others.map((joke) => edits.row({ kind: 'action', id: joke.id, label: jokeName(joke), run: () => gig.add(joke) }))}>
      Add joke
    </MenuButton>
  )
}

function JokeCard({ gig, row }: { gig: OpenGig; row: GigRow }) {
  const { pace } = usePreferences()
  const edits = useWrites()
  const id = useId()
  const { joke, tells } = row
  const length = joke && gig.page && lengthOfPart(joke, spokenWpm(gig.page, JOKES_FORMAT, pace))
  const lines = linesToTell(joke)
  // One whose line has gone from the joke since is what the night says it was.
  const gone = tells.filter(({ line }) => !lines.some(({ id }) => id === line))
  return (
    <section className="ed-insp-card" aria-label="Joke">
      <h3 className="w-card-title ed-insp-card-title">Joke</h3>
      <p className="w-row-title ed-insp-section-name">
        <Bidi>{joke ? jokeName(joke) : row.name}</Bidi>
      </p>
      {joke ? null : <p className="w-meta gg-off">{gig.isCut(row.of) ? 'In Cuts' : 'Deleted joke'}</p>}
      {lines.map(({ id: line, takes }) => {
        const told = tells.find((one) => one.line === line)
        const kept = told && !takes.some((take) => take.id === told.take)
        return (
          <Row key={line} label="Take told" htmlFor={`${id}-${line}`}>
            <select
              id={`${id}-${line}`}
              className="w-value ed-insp-select gg-select"
              value={told?.take ?? ''}
              {...edits.choose((event) => {
                const take = takes.find((one) => one.id === event.target.value)
                if (take) gig.tell(row.id, line, { take: take.id, words: take.words })
              })}
            >
              {told ? null : <option value="">None</option>}
              {kept ? <option value={told.take}>{told.words}</option> : null}
              {takes.map((take, at) => (
                <option key={take.id} value={take.id}>{`${at + 1}, ${take.words}`}</option>
              ))}
            </select>
          </Row>
        )
      })}
      {gone.map(({ line, words }) => (
        <Row key={line} label="Take told">
          <span className="w-value ed-insp-val">
            <Bidi>{words}</Bidi>
          </span>
        </Row>
      ))}
      {length ? (
        <Row label={length.about ? 'Length' : 'Your read'}>
          <span className="w-value ed-insp-val">{`${length.about ? '≈ ' : ''}${formatLength(length.seconds)}`}</span>
        </Row>
      ) : null}
    </section>
  )
}
