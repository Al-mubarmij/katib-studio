/**
 * THE JOKES BESIDE A SET (ADR 0262 SU-2, drawing 07): every joke there is, to drag into the set or add at its
 * end, those in it ticked. The field finds one by any word in it. The project's tree stands under it.
 *
 * Precedent: `reference/patterns/a-set-against-its-minutes.md`.
 */
import { memo, useMemo, useRef, useState } from 'react'
import type { Section } from '@katib/core'
import { autoDir, cn, fieldDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { factsLine } from '@/shared/FactsDot'
import { CheckIcon, CloseIcon, PlusIcon, SearchIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { newJoke } from '../jokes/jokeActs'
import { isRight, jokeName } from '../jokes/jokeName'
import { useType } from '../typeParts'
import { found } from '../jokes/found'
import { shown, liftJoke, useSet } from './useSet'
import '../notes/searchField.css'
import './set.css'

export function SetSidebar() {
  const set = useSet()
  const studio = useStudio()
  const acts = useType()?.acts
  const edits = useWrites()
  const [typed, setTyped] = useState('')
  const jokes = set?.jokes
  const listed = useMemo(() => found(jokes ?? [], typed), [jokes, typed])
  // The rows are drawn again for what is in them, not for every change of the set.
  const now = useRef(set)
  now.current = set
  const act = useRef({ add: (id: string) => now.current?.add(id), open: (id: string) => now.current?.open(id) }).current
  if (!set) return null
  return (
    <section className="st-side" aria-label="Jokes">
      <header className="ed-dock-head">
        <span className="w-card-title ed-dock-title">Jokes</span>
        <Tooltip label="New joke">
          <button type="button" className="ed-dock-collapse st-side__new" aria-label="New joke" {...edits.press(() => acts && void newJoke(studio, acts.goToSection))}>
            <PlusIcon size={16} />
          </button>
        </Tooltip>
      </header>
      <div className="nb-side__search" role="search">
        <span aria-hidden="true" className="nb-side__glyph">
          <SearchIcon size={16} />
        </span>
        <input
          className="nb-side__field"
          type="search"
          {...fieldDir(typed)}
          aria-label="Find in Jokes"
          placeholder="Find in Jokes…"
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          onKeyDown={(event) => event.key === 'Escape' && typed && (event.stopPropagation(), setTyped(''))}
        />
        {typed ? (
          <button type="button" className="nb-side__clear" aria-label="Clear search" onClick={() => setTyped('')}>
            <CloseIcon size={14} />
          </button>
        ) : null}
      </div>
      <ul className="st-jokes" aria-label="Jokes to add">
        {listed.map((joke) => (
          <JokeRow key={joke.id} joke={joke} facts={[shown(set.lengthOf(joke)), ...set.factsOf(joke.id)].join(' · ')} isIn={set.has(joke.id)} can={edits.limit === null} act={act} />
        ))}
      </ul>
      {set.ready && listed.length === 0 ? <p className="w-empty st-none">{typed.trim() ? 'No matches.' : 'No jokes yet.'}</p> : null}
    </section>
  )
}

const JokeRow = memo(function JokeRow({ joke, facts, isIn, can, act }: { joke: Section; facts: string; isIn: boolean; can: boolean; act: { add: (id: string) => void; open: (id: string) => void } }) {
  const name = jokeName(joke)
  return (
    <li className={cn('st-joke-row', isIn && 'is-in')} draggable={can && !isIn} onDragStart={(event) => liftJoke(event, joke.id)}>
      <button type="button" className="st-joke-row__open" onClick={() => act.open(joke.id)}>
        <span className="st-joke-row__name" {...autoDir(name)}>
          {name}
        </span>
        <span className={cn('w-meta st-joke-row__length', isRight(name) && 'is-right')}>{factsLine(facts)}</span>
      </button>
      {isIn ? (
        <span className="st-joke-row__add">
          <CheckIcon size={16} />
          <span className="w-visually-hidden">In this set</span>
        </span>
      ) : can ? (
        <Tooltip label="Add to the set">
          <button type="button" className="st-joke-row__add" aria-label={`Add “${name}” to the set`} onClick={() => act.add(joke.id)}>
            <PlusIcon size={16} />
          </button>
        </Tooltip>
      ) : null}
    </li>
  )
})
