/**
 * A POST'S FACTS ON A PHONE (ADR 0258), as rows of Properties: the desk's own (`PostFacts.tsx`), with
 * each choice a page the row pushes, and the day and the hour in the phone's own pickers.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md`, in the rows of
 * `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { lazy, Suspense, useId } from 'react'
import { POST_STAGES } from '@katib/packs/posts'
import { ChoiceRow, OptionList, PhoneField, SwitchRow } from '@/shared/phone/controls'
import { ListGroup } from '@/shared/phone/rows'
import type { TypePage } from '../typeParts'
import { DayField, HourField, PickerRow } from './DayField'
import { actsOn, useMonth } from './month'
import type { Month, Post } from './monthActs'
import { isAnswered, makesLabel } from './PostFacts'
import { PostPicture } from './PostPictureRow'

const AnsweredBy = lazy(() => import('../answers/AnsweredBy').then((part) => ({ default: part.AnsweredBy })))

const NONE = 'None'

/** The post a pushed page is about, as it is now. */
function usePost(id: string): { month: Month; post: Post | undefined } {
  const month = useMonth()
  return { month, post: month.posts.find((post) => post.id === id) }
}

type Fact = 'stage' | 'idea' | 'creator'
const FACTS: Record<Fact, string> = { stage: 'Stage', idea: 'Idea', creator: 'Creator' }

function ChoicePage({ id, fact, pop }: { id: string; fact: Fact; pop: () => void }) {
  const { month, post } = usePost(id)
  if (!post) return null
  const named = fact === 'creator' ? month.creators.map(({ id: one, name }) => ({ id: one, label: name })) : month.ideas.map((idea) => ({ id: idea, label: idea }))
  return (
    <OptionList
      legend={FACTS[fact]}
      options={fact === 'stage' ? POST_STAGES : [{ id: '', label: NONE }, ...named]}
      value={fact === 'stage' ? post.stage.id : ((fact === 'creator' ? post.creator?.id : post.idea) ?? '')}
      onChoose={(chosen, how) => {
        const acts = actsOn(month, post)
        if (fact === 'stage') acts.stage(chosen)
        else acts[fact](chosen || null)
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
      {month.creators.length > 0 ? <ChoiceRow label="Creator" answer={post.creator?.name ?? NONE} onPress={() => push({ title: 'Creator', Page: ({ pop }) => <ChoicePage id={id} fact="creator" pop={pop} /> })} /> : null}
      <ChoiceRow label="Stage" answer={post.stage.label} onPress={() => push({ title: 'Stage', Page: ({ pop }) => <ChoicePage id={id} fact="stage" pop={pop} /> })} />
      <PostPicture document={post.doc} change={month.change} push={push} />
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
