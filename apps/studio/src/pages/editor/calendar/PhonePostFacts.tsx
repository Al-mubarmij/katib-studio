/**
 * A POST'S FACTS ON A PHONE (ADR 0258), as rows of Properties: the desk's own (`PostFacts.tsx`), with
 * each choice a page the row pushes, and the day and the hour in the phone's own pickers.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md`, in the rows of
 * `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { lazy, Suspense, useId, type ReactNode } from 'react'
import { POST_STAGES } from '@katib/packs/posts'
import { ChoiceRow, OptionList, PhoneField, SwitchRow } from '@/shared/phone/controls'
import { ListGroup } from '@/shared/phone/rows'
import type { TypePage } from '../typeParts'
import { DayField, HourField } from './DayField'
import { actsOn, useMonth, type Month, type Post } from './month'
import { isAnswered, makesLabel } from './PostFacts'

const AnsweredBy = lazy(() => import('../answers/AnsweredBy').then((part) => ({ default: part.AnsweredBy })))

const NONE = 'None'

/** The post a pushed page is about, as it is now. */
function usePost(id: string): { month: Month; post: Post | undefined } {
  const month = useMonth()
  return { month, post: month.posts.find((post) => post.id === id) }
}

function ChoicePage({ id, fact, pop }: { id: string; fact: 'stage' | 'idea'; pop: () => void }) {
  const { month, post } = usePost(id)
  if (!post) return null
  return (
    <OptionList
      legend={fact === 'stage' ? 'Stage' : 'Idea'}
      options={fact === 'stage' ? POST_STAGES : [{ id: '', label: NONE }, ...month.ideas.map((idea) => ({ id: idea, label: idea }))]}
      value={fact === 'stage' ? post.stage.id : (post.idea ?? '')}
      onChoose={(chosen, how) => {
        actsOn(month, post)[fact](chosen)
        if (how === 'tap') pop()
      }}
    />
  )
}

function MakesPage({ id }: { id: string }) {
  const { month, post } = usePost(id)
  if (!post) return null
  const acts = actsOn(month, post)
  return (
    <div className="phone-properties__form">
      <PhoneField label={makesLabel(post)} labelHidden enterKeyHint="done" value={acts.typed.makes} onChange={acts.makes} />
    </div>
  )
}

function PickerRow({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <li className="phone-item phone-item--1 cal-picker-row">
      <label className="phone-item__line1" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </li>
  )
}

export function PhonePostRows({ month, post, push, alone = false }: { month: Month; post: Post; push: (page: TypePage) => void; alone?: boolean }) {
  const key = useId()
  const acts = actsOn(month, post)
  const { id } = post
  const makes = makesLabel(post)
  const rows = (
    <>
      <PickerRow label="Day" htmlFor={`${key}-day`}>
        <DayField id={`${key}-day`} value={post.day} words={month.words} onChange={acts.day} />
      </PickerRow>
      <PickerRow label="Hour" htmlFor={`${key}-hour`}>
        <HourField id={`${key}-hour`} value={post.hour} words={month.words} onChange={acts.hour} />
      </PickerRow>
      <ChoiceRow label="Idea" answer={post.idea ?? NONE} onPress={() => push({ title: 'Idea', Page: ({ pop }) => <ChoicePage id={id} fact="idea" pop={pop} /> })} />
      <ChoiceRow label="Stage" answer={post.stage.label} onPress={() => push({ title: 'Stage', Page: ({ pop }) => <ChoicePage id={id} fact="stage" pop={pop} /> })} />
      <ChoiceRow label={makes} answer={acts.typed.makes} onPress={() => push({ title: makes, Page: () => <MakesPage id={id} /> })} />
      <SwitchRow label="Pinned" checked={post.pinned} onChange={acts.pinned} />
    </>
  )
  return alone ? (
    <>
      <ListGroup heading={post.title} typedHeading>
        {rows}
      </ListGroup>
      {isAnswered(post) ? (
        <ListGroup heading="Answers">
          <Suspense fallback={null}>
            <AnsweredBy document={post.doc} phone words />
          </Suspense>
        </ListGroup>
      ) : null}
    </>
  ) : (
    rows
  )
}
