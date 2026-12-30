/**
 * CATCH UP (ADR 0259 point 7): what waits for this person, what this person waits for, and what the
 * others changed since this person was last here. A press on a line goes to the words it is about.
 *
 * THE KEYBOARD: the arrows go from line to line, and Return goes to its place. The list is one stop, at
 * the line chosen, and the Inspector shows that line.
 *
 * Precedent: `reference/patterns/ask-and-catch-up.md` (Word's Catch up, Procore's questions and answers,
 * and the assigned comments of Google Docs).
 */
import { Fragment, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { autoDir, cn, Words } from '@katib/ui'
import { ListRow, PlainList, RowFacts } from '@/shared/phone/rows'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useCompactShell } from '@/shared/useCompactShell'
import { EmptyLine, InstrumentScreen, PlainHeading } from '../deliverables/phoneInstrument'
import { select, useCaught, useSelected } from './caught'
import { refresh } from './catchUpServer'
import { useGroups, useLineActs, type Entry, type Group } from './catchUpLines'
import type { Asked } from './catchUpWords'
import { HeldActs, PhoneHeld } from './HeldLines'
import '../typeViews/typeViews.css'
import './catchUp.css'

const NOTHING = 'Nothing waits for you.'

export function CatchUpView({ phone }: { phone: { back: TopBarBack } }) {
  const compact = useCompactShell()
  const { sharedId, ready } = useCaught()
  const { live } = useStudioStorage()
  const groups = useGroups()
  // Read again as it is opened: who wrote where comes from the server.
  useEffect(() => {
    if (sharedId === null) return
    void refresh(sharedId)
    // And while it stands open, a few seconds after somebody writes.
    let waits: ReturnType<typeof setTimeout> | undefined
    const stop = live.subscribe((change) => {
      if (change.kind !== 'document') return
      waits ??= setTimeout(() => {
        waits = undefined
        void refresh(sharedId)
      }, 3000)
    })
    return () => {
      stop()
      clearTimeout(waits)
    }
  }, [sharedId, live])
  if (compact)
    return (
      <InstrumentScreen title="Catch up" back={phone.back} helpTopic="ask-and-catch-up">
        {ready && groups.length === 0 ? <EmptyLine>{NOTHING}</EmptyLine> : null}
        {groups.map(({ id, name, lines, people }) => (
          <section key={id} aria-label={name}>
            <PlainHeading>{name}</PlainHeading>
            <ByPerson group={{ name, lines, people }}>
              {(label, shown) => (
                <PlainList label={label}>
                  {shown.map((line) => (
                    <Fragment key={line.key}>
                      <PhoneLine line={line} acting />
                      {'kind' in line.of && line.of.kind === 'until' && line.of.held.length > 1 ? <PhoneHeld held={line.of.held} /> : null}
                    </Fragment>
                  ))}
                </PlainList>
              )}
            </ByPerson>
          </section>
        ))}
      </InstrumentScreen>
    )
  return <DeskCatchUp />
}

/** A group's lines in one list, or a list to each person they wait for, under that person's name and with
 *  one reminder for all of it. */
function ByPerson({ group: { name, lines, people }, children }: { group: Omit<Group, 'id'>; children: (label: string, lines: readonly Entry[]) => ReactNode }) {
  if (!people) return children(name, lines)
  return people.map((person) => (
    <Fragment key={person.key}>
      <PersonHead person={person} />
      {children(person.name, person.lines)}
    </Fragment>
  ))
}
function PersonHead({ person }: { person: Asked<Entry> }) {
  const { reminding } = useLineActs()
  const all = person.lines.length > 1 ? reminding(person.lines.flatMap(({ of }) => ('kind' in of && of.kind === 'question' ? [of] : []))) : null
  return (
    <div className="cu-person">
      <Words as="h3" className="w-sub cu-person__name">
        {person.name}
      </Words>
      {all ? <Remind {...all}>Remind of all</Remind> : null}
    </div>
  )
}
function Remind({ done, send, children }: { done: boolean; send: () => Promise<void>; children: string }) {
  const [sending, setSending] = useState(false)
  return (
    <button
      type="button"
      className="ed-control"
      disabled={done || sending}
      onClick={() => {
        setSending(true)
        void send().finally(() => setSending(false))
      }}
    >
      {done ? 'Reminded' : children}
    </button>
  )
}

/** A line on a phone. With what can be done to it at its end, its day goes under it. `onAll` opens the whole
 *  list, for a line of many places. */
export function PhoneLine({ line, acting = false, onAll }: { line: Entry; acting?: boolean; onAll?: () => void }) {
  const { go } = useLineActs()
  const act = useAct(line)
  const day = line.short === '' ? null : line.late ? <span className="cu-late">{line.short}</span> : line.short
  return (
    <ListRow
      className="cu-phone-row"
      title={line.title}
      {...(line.typed ? {} : { titleText: 'a' })}
      detail={line.facts.join(' · ')}
      detailWraps
      {...(acting && act ? { extra: day ?? undefined, trailing: act } : { value: day ?? undefined })}
      onPress={() => (onAll && 'kind' in line.of && line.of.kind === 'until' ? onAll() : go(line))}
    />
  )
}

/** Remind, Compare or Put back, for a line that has one. */
function useAct(line: Entry) {
  const { since } = useCaught()
  const { reminding, compare } = useLineActs()
  const { of } = line
  if (!('kind' in of))
    return of.wrote.length > 0 && since !== null ? (
      <button type="button" className="ed-control" onClick={() => void compare(of, since)}>
        Compare
      </button>
    ) : null
  if (of.kind === 'until') return of.over ? <HeldActs of={of} /> : null
  const remind = of.kind === 'question' && line.group === 'others' ? reminding([of]) : null
  return remind ? <Remind {...remind}>Remind</Remind> : null
}

function DeskCatchUp() {
  const { ready } = useCaught()
  const groups = useGroups()
  const selected = useSelected()
  const list = useRef<HTMLDivElement>(null)
  const lines = groups.flatMap((group) => group.lines)
  const current = lines.find(({ key }) => key === selected)?.key ?? lines[0]?.key
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const rows = [...list.current!.querySelectorAll<HTMLElement>('.cu-line__go')]
    rows[rows.indexOf(event.currentTarget) + (event.key === 'ArrowDown' ? 1 : -1)]?.focus()
  }
  return (
    <div className="tv-view cu-view" ref={list}>
      <div className="tv-head">
        <h1 className="w-view-title tv-title">Catch up</h1>
      </div>
      {ready && lines.length === 0 ? <p className="w-empty">{NOTHING}</p> : null}
      {groups.map(({ id, name, lines, people }) => (
        <section key={id} aria-label={name}>
          <h2 className="w-card-title cu-head">{name}</h2>
          <ByPerson group={{ name, lines, people }}>
            {(label, rows) => (
              <ul className="cu-list" aria-label={label}>
                {rows.map((line) => (
                  <DeskLine key={line.key} line={line} stop={line.key === current} selected={line.key === selected} onKeyDown={onKeyDown} />
                ))}
              </ul>
            )}
          </ByPerson>
        </section>
      ))}
    </div>
  )
}

function DeskLine({ line, stop, selected, onKeyDown }: { line: Entry; stop: boolean; selected: boolean; onKeyDown: (event: KeyboardEvent<HTMLElement>) => void }) {
  const { go } = useLineActs()
  const act = useAct(line)
  return (
    // The press that goes is the button; one beside it only chooses the line, as the arrows do.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <li className={cn('cu-line', selected && 'is-selected')} onClick={() => select(line.key)}>
      <button type="button" className="cu-line__go" tabIndex={stop ? 0 : -1} aria-current={selected || undefined} onFocus={() => select(line.key)} onClick={() => go(line)} onKeyDown={onKeyDown}>
        <span className="w-cut cu-line__title" {...(line.typed && autoDir(line.title))}>{line.title}</span>
        <span className="w-meta">
          <RowFacts facts={line.facts} />
        </span>
        <span dir="ltr" className={cn('w-meta cu-line__at', line.late && 'cu-late')}>{line.at}</span>
      </button>
      {act}
    </li>
  )
}
