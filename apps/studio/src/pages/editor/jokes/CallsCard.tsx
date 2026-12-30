/**
 * WHAT A JOKE CALLS BACK TO (ADR 0262 SU-2), and the jokes that call it: said once, on the joke, and true in
 * every set. On the Jokes page for the joke the writer is in, and beside a set for the row pressed.
 *
 * Precedent: `reference/patterns/a-set-against-its-minutes.md`.
 */
import { callsOf, setCall } from '@katib/core/lineUp'
import type { Section } from '@katib/core'
import { Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { CloseSmallIcon } from '@/shared/icons'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import type { TypePage, TypeRowProps } from '../typeParts'
import { MenuButton } from '../typeViews/MenuButton'
import { isWritten, jokeName } from './jokeName'
import './jokes.css'

const CALLS = 'Calls back to'
const CALLED = 'Called back in'
const CHOOSE = 'Choose a joke…'

interface CallsProps {
  joke: Section
  jokes: readonly Section[]
  onCall: (to: string, calls: boolean) => void
  push?: (page: TypePage) => void
}

export function Calls({ joke, jokes, onCall, push }: CallsProps) {
  const edits = useWrites()
  const calls = callsOf(joke).flatMap((id) => jokes.find((one) => one.id === id) ?? [])
  const callers = jokes.filter((one) => one[`calls:${joke.id}`])
  const others = jokes.filter((one) => one !== joke && isWritten(one))
  if (others.length === 0) return null
  if (push)
    return (
      <>
        <ListGroup heading={CALLS}>
          {calls.map((one) => (
            <ListRow key={one.id} title={jokeName(one)} trailing={<Remove name={jokeName(one)} onPress={() => onCall(one.id, false)} />} />
          ))}
          <ListRow title={CHOOSE} tone="act" writes onPress={() => push({ title: CALLS, Page: ChooseCall })} />
        </ListGroup>
        {callers.length > 0 ? (
          <ListGroup heading={CALLED}>
            {callers.map((one) => (
              <ListRow key={one.id} title={jokeName(one)} />
            ))}
          </ListGroup>
        ) : null}
      </>
    )
  return (
    <section className="ed-insp-card" aria-label={CALLS}>
      <div className="lt-head">
        <h3 className="w-card-title ed-insp-card-title">{CALLS}</h3>
        <MenuButton name={CALLS} items={() => others.map((one) => edits.row({ kind: 'action', id: one.id, label: jokeName(one), checked: calls.includes(one), run: () => onCall(one.id, !calls.includes(one)) }))}>
          {CHOOSE}
        </MenuButton>
      </div>
      {calls.length > 0 ? (
        <ul className="lt-list lt-calls">
          {calls.map((one) => (
            <li key={one.id} className="lt-take">
              <Words className="lt-called">{jokeName(one)}</Words>
              <Remove name={jokeName(one)} onPress={() => onCall(one.id, false)} />
            </li>
          ))}
        </ul>
      ) : null}
      {callers.length > 0 ? (
        <>
          <h4 className="w-label lt-off lt-calls">{CALLED}</h4>
          <ul className="lt-list">
            {callers.map((one) => (
              <li key={one.id} className="lt-take">
                <Words className="lt-called">{jokeName(one)}</Words>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  )
}

function Remove({ name, onPress }: { name: string; onPress: () => void }) {
  const edits = useWrites()
  const label = `Remove the callback to “${name}”`
  return (
    <Tooltip label="Remove">
      <button type="button" className="lt-delete" aria-label={label} {...edits.press(onPress)}>
        <CloseSmallIcon size={14} />
      </button>
    </Tooltip>
  )
}

/** On a phone, the page of jokes to choose from, those it calls ticked. */
function ChooseCall({ document, section }: TypeRowProps) {
  const { changeDocument } = useStudio()
  if (!section) return null
  const calls = callsOf(section)
  return (
    <PlainList label={CALLS}>
      {document.sections
        .filter((one) => one.id !== section.id && isWritten(one))
        .map((one) => (
          <ListRow key={one.id} title={jokeName(one)} checked={calls.includes(one.id)} checkAt="leading" writes onPress={() => void changeDocument(document.id, (doc) => setCall(doc, section.id, one.id, !calls.includes(one.id)))} />
        ))}
    </PlainList>
  )
}

export function CallsCard({ document, section, push }: TypeRowProps) {
  const { changeDocument } = useStudio()
  if (!section || !isWritten(section)) return null
  return <Calls joke={section} jokes={document.sections} onCall={(to, calls) => void changeDocument(document.id, (doc) => setCall(doc, section.id, to, calls))} push={push} />
}
