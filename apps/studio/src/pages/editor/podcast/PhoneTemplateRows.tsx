/**
 * The rows of `TemplateRows.tsx` on a phone, in Properties: an idea's episode, the template's
 * count, and a part the template has changed since.
 *
 * Precedent: `reference/patterns/an-episode-template.md`, `reference/patterns/an-episode-idea.md`,
 * in the rows of `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import type { Section } from '@katib/core'
import { autoDir } from '@katib/ui'
import { ChoiceRow, FactRow } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import type { TypePage } from '../typeParts'
import { EPISODE_FORMATS } from './startEpisode'
import { NOTHING, useChangedPart, useIdea } from './TemplateRows'

type Push = (page: TypePage) => void
type Props = { of: 'idea'; section: Section; push: Push } | { of: 'made'; made: number } | { of: 'changed'; section: Section; push: Push }

function StartPage({ section }: { section: Section }) {
  const { start } = useIdea(section)
  return (
    <ListGroup>
      {EPISODE_FORMATS.map(({ id, label }) => (
        <ListRow key={id} title={label} writes onPress={() => start(id)} />
      ))}
    </ListGroup>
  )
}

function Idea({ section, push }: { section: Section; push: Push }) {
  const { started, open } = useIdea(section)
  return started ? (
    <ChoiceRow label="Episode" answer={started.join(' · ')} onPress={open} />
  ) : (
    <ChoiceRow label="Episode" answer="Start episode" onPress={() => push({ title: 'Start episode', Page: () => <StartPage section={section} /> })} />
  )
}

const TITLE = 'Changed in the template'

function ChangedPage({ section, pop }: { section: Section; pop: () => void }) {
  const changed = useChangedPart(section)
  if (!changed) return null
  const words = (text: string) => (
    <li className="ep-phone__words" {...autoDir(text)}>
      {text.trim() || NOTHING}
    </li>
  )
  const then = (run: () => void) => () => {
    run()
    pop()
  }
  return (
    <>
      <ListGroup heading="Then">{words(changed.then)}</ListGroup>
      <ListGroup heading="Now">{words(changed.now)}</ListGroup>
      <ListGroup>
        <ListRow title="Use the template’s current text" tone="act" writes disabled={changed.kept !== null} reason={changed.kept ?? undefined} onPress={then(changed.use)} />
        <ListRow title="Mark as caught up" tone="act" writes onPress={then(changed.catchUp)} />
        <ListRow title="Show in template" tone="act" onPress={changed.show} />
      </ListGroup>
    </>
  )
}

function Changed({ section, push }: { section: Section; push: Push }) {
  if (!useChangedPart(section)) return null
  return (
    <ListGroup>
      <ListRow title={TITLE} chevron onPress={() => push({ title: TITLE, Page: ({ section: shown, pop }) => (shown ? <ChangedPage section={shown} pop={pop} /> : null) })} />
    </ListGroup>
  )
}

export function PhoneTemplateRow(props: Props) {
  if (props.of === 'idea') return <Idea section={props.section} push={props.push} />
  if (props.of === 'made') return <FactRow label="Episodes made from it" value={props.made} />
  return <Changed section={props.section} push={props.push} />
}
