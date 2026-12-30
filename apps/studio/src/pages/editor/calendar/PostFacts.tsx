/**
 * A POST'S FACTS (ADR 0258): its title, where it goes, its day and hour, its idea, its stage, who
 * makes its picture and whether it is pinned. The Inspector shows them for the post pressed in the
 * Calendar, with its words and the way in; with none pressed, how the Calendar itself is set. With a
 * post open they stand among the document's own, there and in a phone's Properties.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md`, in the Inspector's own rows.
 */
import { Suspense, lazy, useId } from 'react'
import type { WeekStart } from '@katib/core/posts'
import { isFilmed, placeOf, POST_STAGES } from '@katib/packs/posts'
import { autoDir, fieldDir } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import type { TypePage, TypeRowProps } from '../typeParts'
import { Row, StageSelect } from '../typeViews/facts'
import { DayField, HourField } from './DayField'
import { actsOn, useMonth } from './month'
import type { Month, Post } from './monthActs'
import './calendar.css'

/** Who answered it, fetched with the first post somebody has. */
const PostAnswers = lazy(() => import('../answers/AnsweredBy'))
export const isAnswered = ({ doc }: Post): boolean => doc.comments?.some(({ verdict, material }) => verdict && !material) === true

const NewBioFacts = lazy(() => import('./BioFacts').then((m) => ({ default: m.NewBioFacts })))
const PhoneRows = lazy(() => import('./PhonePostFacts').then((m) => ({ default: m.PhonePostRows })))

const Picture = lazy(() => import('./PostPictureRow').then((m) => ({ default: m.PostPicture })))

/** Who makes what the post shows: its picture, or its film. */
export const makesLabel = ({ doc }: Post) => (isFilmed(doc.formatId) ? 'Filmed by' : 'Picture by')

export const WEEK_STARTS: readonly { id: string; label: string }[] = [
  { id: '6', label: 'Saturday' },
  { id: '0', label: 'Sunday' },
  { id: '1', label: 'Monday' },
]

function DeskRows({ month, post }: { month: Month; post: Post }) {
  const edits = useWrites()
  const id = useId()
  const acts = actsOn(month, post)
  return (
    <>
      <Row label="Day" htmlFor={`${id}-day`}>
        <DayField id={`${id}-day`} value={post.day} words={month.words} onChange={acts.day} />
      </Row>
      <Row label="Hour" htmlFor={`${id}-hour`}>
        <HourField id={`${id}-hour`} value={post.hour} words={month.words} onChange={acts.hour} />
      </Row>
      <Row label="Idea" htmlFor={`${id}-idea`}>
        <select id={`${id}-idea`} className="w-value ed-insp-select" value={post.idea ?? ''} {...edits.choose((event) => acts.idea(event.target.value || null))}>
          <option value="">None</option>
          {month.ideas.map((idea) => (
            <option key={idea} value={idea}>
              {idea}
            </option>
          ))}
        </select>
      </Row>
      {post.idea !== null ? (
        <Row label="">
          <button type="button" className="ed-control" onClick={() => month.sameIdea(post.idea!)}>
            Same idea
          </button>
        </Row>
      ) : null}
      {month.creators.length > 0 ? (
        <Row label="Creator" htmlFor={`${id}-creator`}>
          <select id={`${id}-creator`} className="w-value ed-insp-select" value={post.creator?.id ?? ''} {...edits.choose((event) => acts.creator(event.target.value || null))}>
            <option value="">None</option>
            {month.creators.map((one) => (
              <option key={one.id} value={one.id}>
                {one.name}
              </option>
            ))}
          </select>
        </Row>
      ) : null}
      <Row label="Stage" htmlFor={`${id}-stage`}>
        <StageSelect id={`${id}-stage`} stages={POST_STAGES} value={post.stage.id} onChoose={acts.stage} />
      </Row>
      <Suspense fallback={null}>
        <Picture document={post.doc} change={month.change} />
      </Suspense>
      <Row label={makesLabel(post)} htmlFor={`${id}-makes`}>
        <input id={`${id}-makes`} type="text" className="w-value ed-insp-number cal-field" autoComplete="off" {...fieldDir(acts.typed.makes)} value={acts.typed.makes} {...edits.type((event) => acts.makes(event.target.value))} />
      </Row>
      <Row label="Pinned" htmlFor={`${id}-pinned`}>
        <input id={`${id}-pinned`} type="checkbox" checked={post.pinned} {...edits.tick((event) => acts.pinned(event.target.checked))} />
      </Row>
    </>
  )
}

/** What a post says, its parts one after another. */
const wordsOf = ({ doc }: Post): string => doc.sections.flatMap((section) => section.body.trim() || []).join('\n\n')

/** How the Calendar is set, while no post is pressed. */
function Setting({ month, zones }: { month: Month; zones: readonly string[] }) {
  const edits = useWrites()
  const id = useId()
  return (
    <section className="ed-insp-card" aria-label="Calendar">
      <h3 className="w-card-title ed-insp-card-title">Calendar</h3>
      <Row label="Week starts on" htmlFor={`${id}-week`}>
        <select id={`${id}-week`} className="w-value ed-insp-select" value={month.weekStarts} {...edits.choose((event) => month.setWeekStarts(Number(event.target.value) as WeekStart))}>
          {WEEK_STARTS.map((day) => (
            <option key={day.id} value={day.id}>
              {day.label}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Time zone" htmlFor={`${id}-zone`}>
        <select id={`${id}-zone`} className="w-value ed-insp-select cal-zone" value={month.timeZone ?? ''} {...edits.choose((event) => month.setTimeZone(event.target.value || null))}>
          <option value="">This device’s</option>
          {zones.map((zone) => (
            <option key={zone} value={zone}>
              {zone.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      </Row>
    </section>
  )
}

/** The zones a browser knows, with the one chosen where it does not know it. */
const zonesWith = (chosen: string | null): string[] => {
  const known: string[] = Intl.supportedValuesOf?.('timeZone') ?? []
  return chosen === null || known.includes(chosen) ? known : [chosen, ...known]
}

/** The facts of the post pressed in the Calendar. */
export function PostFacts({ push }: { push?: (page: TypePage) => void }) {
  const month = useMonth()
  const edits = useWrites()
  const id = useId()
  const post = month.selected
  if (month.selectedBio && !push)
    return (
      <Suspense fallback={null}>
        <NewBioFacts month={month} bio={month.selectedBio} />
      </Suspense>
    )
  if (!post) return <Setting month={month} zones={zonesWith(month.timeZone)} />
  if (push)
    return (
      <Suspense fallback={null}>
        <PhoneRows month={month} post={post} push={push} alone />
      </Suspense>
    )
  const acts = actsOn(month, post)
  const words = wordsOf(post)
  return (
    <>
      <section className="ed-insp-card" aria-label="Post" key={post.id}>
        <h3 className="w-card-title ed-insp-card-title">Post</h3>
        <input type="text" className="ed-input cal-title" aria-label="Title" placeholder="Untitled" {...fieldDir(acts.typed.title)} value={acts.typed.title} {...edits.type((event) => acts.title(event.target.value))} />
        <Row label="Where">
          <span className="w-value ed-insp-val">{post.place}</span>
        </Row>
        <DeskRows month={month} post={post} />
      </section>
      {isAnswered(post) ? (
        <Suspense fallback={null}>
          <PostAnswers document={post.doc} />
        </Suspense>
      ) : null}
      <section className="ed-insp-card" aria-labelledby={`${id}-words`}>
        <h3 id={`${id}-words`} className="w-card-title ed-insp-card-title">
          The words
        </h3>
        {words ? (
          <p className="w-body-sm cal-words" {...autoDir(words)}>
            {words}
          </p>
        ) : null}
        <button type="button" className="ed-control ed-control--accent" onClick={() => month.open(post.id)}>
          Open
        </button>
      </section>
    </>
  )
}

/** The same facts among the open post's own. */
export function PostRows({ document, format, push }: TypeRowProps) {
  return placeOf(format.id) ? <OpenPost id={document.id} push={push} /> : null
}

function OpenPost({ id, push }: { id: string; push?: (page: TypePage) => void }) {
  const month = useMonth()
  const post = month.posts.find((one) => one.id === id)
  if (!post || !month.ready) return null
  return push ? (
    <Suspense fallback={null}>
      <PhoneRows month={month} post={post} push={push} />
    </Suspense>
  ) : (
    <DeskRows month={month} post={post} />
  )
}
