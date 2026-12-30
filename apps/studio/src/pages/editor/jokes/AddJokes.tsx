/** On a phone, every joke there is, those already in a set or on a gig ticked; a tap puts one in at the end or
 *  takes it out (ADR 0262 SU-2). */
import { useMemo, useState } from 'react'
import type { Section } from '@katib/core'
import { fieldDir } from '@katib/ui'
import { CLOSE_LABEL } from '@/shared/phone/phoneWords'
import { ListRow, PlainList } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import type { SheetHeight } from '@/shared/phone/sheetDrag'
import { found } from './found'
import { jokeName } from './jokeName'
import '../notes/searchField.css'
import './jokes.css'

const HEIGHTS: readonly SheetHeight[] = ['large']

interface AddJokesProps {
  jokes: readonly Section[]
  has: (id: string) => boolean
  onPress: (joke: Section) => void
  value?: (joke: Section) => string
  onClose: () => void
}

export function AddJokes({ jokes, has, onPress, value, onClose }: AddJokesProps) {
  const [typed, setTyped] = useState('')
  const listed = useMemo(() => found(jokes, typed), [jokes, typed])
  return (
    <Sheet open onClose={onClose} title="Add jokes" kind="panel" modal heights={HEIGHTS} close={{ label: CLOSE_LABEL }} focusOnOpen={false}>
      <div className="nb-side__search st-find" role="search">
        <input className="nb-side__field" type="search" {...fieldDir(typed)} aria-label="Find in Jokes" placeholder="Find in Jokes…" autoComplete="off" value={typed} onChange={(event) => setTyped(event.target.value)} />
      </div>
      <PlainList label="Jokes to add">
        {listed.map((joke) => (
          <ListRow key={joke.id} title={jokeName(joke)} value={value?.(joke)} checked={has(joke.id)} checkAt="leading" writes onPress={() => onPress(joke)} />
        ))}
      </PlainList>
      {listed.length === 0 ? <p className="w-empty st-none">{typed.trim() ? 'No matches.' : 'No jokes yet.'}</p> : null}
    </Sheet>
  )
}
