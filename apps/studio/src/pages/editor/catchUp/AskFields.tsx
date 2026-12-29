/**
 * WHOM A COMMENT ASKS, AND BY WHEN (ADR 0259 point 7): the one line "Ask somebody" opens in the box for
 * a new comment, and the same line on a question's card, where whoever may change the comment changes
 * it. It is fetched with the first press or the first question on a page.
 *
 * FOR takes a member of a shared project by name, from the field's own list, or the name of somebody
 * who is not in it; two members of one name are told apart by their address. BY is the device's own date
 * picker, read in the project's words. HOLDS UP, the pages that cannot be finished without the answer,
 * comes once the question is asked.
 *
 * Precedent: `reference/patterns/ask-and-catch-up.md`.
 */
import { useEffect, useId, useRef, useState } from 'react'
import type { AskedPerson, RangeComment, RangeCommentStamp } from '@katib/core'
import { questionFields, withQuestion, type QuestionChange } from '@katib/core/catchUp'
import type { Day } from '@katib/core/posts'
import { autoDir, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { FactsDot } from '@/shared/FactsDot'
import { useProjectDocuments } from './useProjectDocuments'
import { OpenToAll, ProjectLimit, writesUnder } from '@/shared/projectLimit'
import { DayField } from '../calendar/DayField'
import type { MenuBarItem } from '../MenuBar'
import { MenuButton } from '../typeViews/MenuButton'
import { useServerAnswer } from './catchUpServer'
import { dueWords } from './catchUpWords'
import { useDays } from './useDays'
import './askFields.css'

type Asked = NonNullable<RangeCommentStamp['asked']>

/** The members a question can be for, each by the name the field knows them by. */
function useMembers(): { person: AskedPerson; name: string }[] {
  const { activeProject, liveRole } = useStudio()
  const [server] = useServerAnswer(liveRole === null ? null : (activeProject?.sharedId ?? null))
  // One who only views has no way to answer.
  const people = server?.answer?.people.filter(({ role }) => role !== 'viewer') ?? []
  return people.map(({ userId, name, email }) => ({ person: { id: userId, name }, name: email ? `${name} (${email})` : name }))
}

/** `everyLetter`: the box for a new comment, whose words are not posted yet. `limit`: why this person may not
 *  ask here, where the question is not in the box or on a card that shows it only to be read. */
export function ForField({ id, value, onChange, everyLetter = false, focus = false, limit = null }: { limit?: string | null; id: string; value: AskedPerson | undefined; onChange: (person: AskedPerson | null) => void; everyLetter?: boolean; focus?: boolean }) {
  const members = useMembers()
  const shown = (value && members.find(({ person }) => person.id === value.id)?.name) ?? value?.name ?? ''
  const [typed, setTyped] = useState<string | null>(null)
  const field = useRef<HTMLInputElement>(null)
  const list = useId()
  useEffect(() => {
    if (focus) field.current?.focus()
  }, [focus])
  const now = typed ?? shown
  const give = (text: string) => {
    const name = text.trim()
    const member = members.find((one) => one.name.toLocaleLowerCase() === name.toLocaleLowerCase())
    const next = member?.person ?? (name === '' ? null : { name })
    if (next?.id !== value?.id || next?.name !== value?.name) onChange(next)
  }
  return (
    <>
      <input
        ref={field}
        id={id}
        type="text"
        className="w-value ed-insp-number ask-for"
        autoComplete="off"
        list={members.length > 0 ? list : undefined}
        {...autoDir(now)}
        value={now}
        {...writesUnder(limit).type(({ target }) => {
          setTyped(target.value)
          if (everyLetter || members.some(({ name }) => name === target.value)) give(target.value)
        })}
        onBlur={() => {
          if (typed !== null) give(typed)
          setTyped(null)
        }}
        onKeyDown={(event) => {
          // Return in the box posts the comment; on a card it takes what is typed.
          if (event.key === 'Enter' && !everyLetter) event.currentTarget.blur()
        }}
      />
      {members.length > 0 ? (
        <datalist id={list}>
          {members.map(({ person, name }) => (
            <option key={person.id} value={name} />
          ))}
        </datalist>
      ) : null}
    </>
  )
}

export function ByField({ id, value, onChange, limit = null }: { limit?: string | null; id: string; value: Day | undefined; onChange: (day: Day | null) => void }) {
  const { days } = useDays()
  return (
    // Whoever wrote the comment may change its day, and not only those who may change the page.
    <ProjectLimit.Provider value={limit}>
      <DayField id={id} value={value ?? null} words={{ ...days, day: (day) => `${days.weekday(day)} ${days.short(day)}` }} onChange={onChange} />
    </ProjectLimit.Provider>
  )
}

/** The pages of the project, ticked in a menu; not the one the question is on. */
export function HoldsField({ question, pageId, onChange }: { question: RangeComment; pageId: string; onChange: (holds: string[]) => void }) {
  const pages = useProjectDocuments()
  const holds = (question.holds ?? []).filter((id) => pages.some((page) => page.id === id))
  const only = holds.length === 1 && pages.find(({ id }) => id === holds[0])?.title
  return (
    <OpenToAll>
      <MenuButton
        name="Holds up"
        className="ask-holds"
        items={() =>
          pages.flatMap(({ id, title }): MenuBarItem[] =>
            id === pageId ? [] : [{ kind: 'action', id, label: title, checked: holds.includes(id), run: () => onChange(holds.includes(id) ? holds.filter((one) => one !== id) : [...holds, id]) }],
          )
        }
      >
        <span className="w-visually-hidden">Holds up </span>
        {only ? <bdi>{only}</bdi> : holds.length === 0 ? 'None' : `${holds.length} pages`}
      </MenuButton>
    </OpenToAll>
  )
}

/** For and By, in the box for a new comment. */
export function AskFields({ asked, onAsk }: { asked: Asked; onAsk: (asked: Asked) => void }) {
  const id = useId()
  const change = (next: QuestionChange) => onAsk(questionFields({ ...asked, ...next }))
  return (
    <div className="ask-line">
      <label className="w-label" htmlFor={`${id}-for`}>
        For
      </label>
      <ForField id={`${id}-for`} value={asked.for} onChange={(person) => change({ for: person })} everyLetter focus />
      <label className="w-label" htmlFor={`${id}-by`}>
        By
      </label>
      <ByField id={`${id}-by`} value={asked.by} onChange={(by) => change({ by })} />
    </div>
  )
}

/** The line on a question's card: read, or changed in place while the card is chosen. */
export function AskedLine({ comment, edits, focus }: { comment: RangeComment; edits: boolean; focus: boolean }) {
  const { activeDocument, changeDocument } = useStudio()
  const pages = useProjectDocuments()
  const told = useDays()
  const id = useId()
  if (!edits) {
    const due = comment.by && dueWords(comment.by, told)
    const holds = (comment.holds ?? []).flatMap((held) => pages.find((page) => page.id === held)?.title ?? [])
    const facts = [
      comment.for && (
        <>
          For <bdi>{comment.for.name}</bdi>
        </>
      ),
      due && <span className={cn(due.late && comment.state === 'open' && 'cu-late')}>{comment.state === 'open' ? due.text : `by ${told.days.short(comment.by!)}`}</span>,
      holds.length > 0 && (
        <>
          holds up <bdi>{holds.join(', ')}</bdi>
        </>
      ),
    ].filter(Boolean)
    return (
      <p className="w-meta ask-said">
        {facts.map((fact, index) => (
          <span key={index}>
            {index > 0 ? <FactsDot /> : null}
            {fact}
          </span>
        ))}
      </p>
    )
  }
  const change = (next: QuestionChange) => void changeDocument(activeDocument!.id, (doc) => withQuestion(doc, comment.id, next))
  return (
    <div className="ask-line">
      <label className="w-label" htmlFor={`${id}-for`}>
        For
      </label>
      <ForField id={`${id}-for`} value={comment.for} onChange={(person) => change({ for: person })} focus={focus} />
      <label className="w-label" htmlFor={`${id}-by`}>
        By
      </label>
      <ByField id={`${id}-by`} value={comment.by} onChange={(by) => change({ by })} />
      <span className="w-label">Holds up</span>
      <HoldsField question={comment} pageId={activeDocument!.id} onChange={(holds) => change({ holds })} />
    </div>
  )
}
