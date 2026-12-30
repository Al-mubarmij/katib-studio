/**
 * THE SAME JOKE IN ANOTHER LANGUAGE (ADR 0262 SU-4): the two are tied here, and each is a joke of its own. The
 * other's name opens it beside the page. A joke that is tied already is not one to choose.
 *
 * Precedent: `reference/patterns/a-joke-in-two-languages.md`.
 */
import { alsoIn, setAlso } from '@katib/core/inTwoLanguages'
import { Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { CloseSmallIcon } from '@/shared/icons'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import type { MenuBarItem } from '../MenuBar'
import { useType, type TypeRowProps } from '../typeParts'
import { MenuButton } from '../typeViews/MenuButton'
import { isWritten, jokeName } from './jokeName'
import { HEADING, paneOf, writeOther } from './other'
import './jokes.css'

const CHOOSE = 'Choose a joke…'
const NEW = 'New joke'

/** The jokes it may be: written, and not one in two languages already. */
function free({ document, section }: Pick<TypeRowProps, 'document' | 'section'>) {
  const tied = alsoIn(document.sections)
  return document.sections.filter((one) => one.id !== section?.id && isWritten(one) && !tied.has(one.id))
}

export function OtherLanguageCard({ document, section, push }: TypeRowProps) {
  const { changeDocument } = useStudio()
  const acts = useType()?.acts
  const edits = useWrites()
  const others = (section && alsoIn(document.sections).get(section.id)) ?? []
  if (!section || !acts || (others.length === 0 && !isWritten(section))) return null
  const tie = (other: string, also: boolean) => void changeDocument(document.id, (doc) => setAlso(doc, section.id, other, also))
  const write = () => void writeOther(acts, document.id, section, push !== undefined)
  const remove = (id: string, name: string) => (
    <Tooltip label="Remove">
      <button type="button" className="lt-delete" aria-label={`Remove “${name}”`} {...edits.press(() => tie(id, false))}>
        <CloseSmallIcon size={14} />
      </button>
    </Tooltip>
  )
  if (push) {
    /** Over the joke it is of. */
    const open = (id: string) => () => {
      acts.goToSection(document.id, section.id)
      acts.showPane(paneOf(id))
    }
    return (
      <ListGroup heading={HEADING}>
        {others.map((one) => (
          <ListRow key={one.id} title={jokeName(one)} onPress={open(one.id)} trailing={remove(one.id, jokeName(one))} />
        ))}
        {others.length === 0 ? <ListRow title={CHOOSE} tone="act" writes onPress={() => push({ title: HEADING, Page: ChooseOther })} /> : null}
        {others.length === 0 ? <ListRow title={NEW} tone="act" writes onPress={write} /> : null}
      </ListGroup>
    )
  }
  const choices = (): MenuBarItem[] => [
    { kind: 'action', id: 'new', label: NEW, run: write },
    ...free({ document, section }).map((one, at): MenuBarItem[] => [
      ...(at === 0 ? [{ kind: 'separator', id: 'jokes' } as const] : []),
      { kind: 'action', id: one.id, label: jokeName(one), run: () => tie(one.id, true) },
    ]).flat(),
  ]
  return (
    <section className="ed-insp-card" aria-label={HEADING}>
      <div className="lt-head">
        <h3 className="w-card-title ed-insp-card-title">{HEADING}</h3>
        {others.length === 0 ? (
          <MenuButton name={HEADING} items={choices}>
            {CHOOSE}
          </MenuButton>
        ) : null}
      </div>
      {others.length > 0 ? (
        <ul className="lt-list lt-calls">
          {others.map((one) => (
            <li key={one.id} className="lt-take">
              <button type="button" className="lt-tell" onClick={() => acts.showPane(paneOf(one.id))}>
                <Words className="lt-said">{jokeName(one)}</Words>
              </button>
              {remove(one.id, jokeName(one))}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function ChooseOther({ document, section, pop }: TypeRowProps & { pop: () => void }) {
  const { changeDocument } = useStudio()
  if (!section) return null
  const press = (id: string) => () => {
    void changeDocument(document.id, (doc) => setAlso(doc, section.id, id, true))
    pop()
  }
  return (
    <PlainList label={HEADING}>
      {free({ document, section }).map((one) => (
        <ListRow key={one.id} title={jokeName(one)} writes onPress={press(one.id)} />
      ))}
    </PlainList>
  )
}
