/**
 * THE CALENDAR (ADR 0258): a Campaign's posts on the days they go out, a month at a time, and those
 * with no day at the foot. The writer moves a post by dragging it to another day, or to the foot;
 * starts one on a day by its +; and goes into one by pressing it twice or by Return. Pressing it once
 * selects it, and the Inspector shows its facts and its words.
 *
 * It is a plan. Nothing here sends a post, and no screen says that one will be sent.
 *
 * THE KEYBOARD is a grid's: one stop, on a day or on a post. Left and right go from day to day, up and
 * down through a day's posts and on to the week above or below, Home and End to the ends of the week,
 * Page Up and Page Down by a month. Return opens a post, and on a day the menu of what to start there.
 * Alt and an arrow moves the post itself, a day or a week (WCAG 2.5.7), and where it went is spoken.
 *
 * AN ARABIC PROJECT'S MONTH runs from the right, with its days and months in Arabic; the studio's own
 * words stay as they are everywhere.
 *
 * THE NOTEBOOK'S PAGES stand in the same month (ADR 0262 point 7), where a day is all that is said of
 * them (`Month.plain`).
 *
 * Precedent: `reference/patterns/a-month-of-posts.md` (Notion's calendar, Airtable's records without
 * dates, Buffer's channels).
 */
import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { addDays, addMonths, monthOf, weekdayOf, weeksOf, type Day } from '@katib/core/posts'
import { POST_PLATFORMS, POST_STAGES } from '@katib/packs/posts'
import { autoDir, Bidi, cn, fieldDir, sideOf, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { useType } from '../typeParts'
import { MenuButton } from '../typeViews/MenuButton'
import { useDayDrag } from './dayDrag'
import { DayPrompt } from './DayField'
import { bioId, countsOf, inView, NEW_BIO, type Month, type NewBio, type Post } from './monthActs'
import { bioMenu, postMenu } from './postMenu'
import { greyed, kindRows, newPost } from './startPost'
import './calendar.css'

/** The month as its feed, fetched when it is first turned to. */
const MonthFeed = lazy(() => import('./MonthFeed').then((m) => ({ default: m.MonthFeed })))

/** How many posts a day shows before the rest are a count, which takes the place of one. */
const FULL = 2

/** Where the keyboard is: a day, or a post on it. */
interface Stop {
  day: Day
  post: string | null
}
interface Menu {
  label: string
  items: MenuBarItem[]
  x: number
  y: number
  back: Element | null
}

export function DeskCalendar({ month }: { month: Month }) {
  const studio = useStudio()
  const acts = useType()?.acts
  const edits = useWrites()
  const { look, see, words, ready, plain } = month
  const [Back, On] = words.rtl ? [ChevronRightIcon, ChevronLeftIcon] : [ChevronLeftIcon, ChevronRightIcon]
  const feed = look.as === 'feed'
  const root = useRef<HTMLDivElement>(null)
  const port = useRef<HTMLDivElement>(null)
  const [menu, setMenu] = useState<Menu | null>(null)
  const [prompt, setPrompt] = useState<{ name: string; day: Day | null; pick: (day: Day) => void; x: number; y: number } | null>(null)
  const [noting, setNoting] = useState<Day | null>(null)
  const [said, setSaid] = useState('')
  const [stop, setStop] = useState<Stop | null>(null)
  // The keyboard goes to the stop once it is drawn, where a key sent it there.
  const goes = useRef(false)

  const weeks = weeksOf(month.month, month.weekStarts)
  const shown = inView(month)
  const on = (day: Day | null) => shown.filter((post) => post.day === day)
  const bioOn = (day: Day | null) => month.bios.find((bio) => bio.day === day)
  /** What the keyboard stops at on a day: its new bios, then its posts. */
  const stopsOn = (day: Day) => [bioOn(day), ...on(day)].flatMap((one) => one?.id ?? [])
  const drawn = weeks.flat()
  const current: Stop = stop && drawn.includes(stop.day) && (stop.post === null || stopsOn(stop.day).includes(stop.post)) ? stop : { day: drawn.includes(month.today) ? month.today : `${month.month}-01`, post: null }

  const move = (post: Post, to: Day | null, from?: Day | null) => {
    month.move(post.id, to, { from })
    // A day with no room for one more is opened, so the post is seen where it went.
    if (to !== null && on(to).length >= FULL) see({ day: to })
    setSaid(month.moved(post.title, to))
  }
  const moveBio = (bio: NewBio, to: Day, from?: Day) => {
    month.moveBio(bio, to, { from })
    setSaid(month.moved(NEW_BIO, to))
  }
  const { drag } = useDayDrag({
    root,
    movable: edits.limit === null && !feed,
    scroller: () => port.current,
    onDrop: (id, to) => {
      const bio = month.bios.find((one) => one.id === id)
      // A bio with no day is the one the account has already, so it is put on a day or not moved.
      if (bio && to !== null && to !== bio.day) moveBio(bio, to)
      const post = month.posts.find((one) => one.id === id)
      if (!post) return
      see({ selected: id })
      if (post.day !== to) move(post, to)
    },
    onHold: (id, at) => openMenu(id, at),
  })

  useLayoutEffect(() => {
    if (!goes.current) return
    const at = root.current?.querySelector<HTMLElement>('.cal-grid [tabindex="0"]')
    if (!at) return
    goes.current = false
    at.focus()
  })

  const go = (to: Stop, turns = false) => {
    goes.current = true
    setStop(to)
    if (to.post !== null) see({ selected: to.post, ...(on(to.day).findIndex(({ id }) => id === to.post) >= visibleOf(on(to.day).length, look.day === to.day, bioOn(to.day)) ? { day: to.day } : {}) })
    if (turns || !drawn.includes(to.day)) see({ month: monthOf(to.day) })
  }
  const start = (day: Day | null) => (formatId: string) => acts && void newPost(studio, acts.goToSection, formatId, { day, idea: look.idea })
  const openDayMenu = (day: Day, box: DOMRect) => {
    const note = month.notes[day]
    setMenu({
      label: words.day(day),
      items: greyed(plain ? plain.begin(day) : [...kindRows(start(day)), { kind: 'separator', id: 'note-break' }, { kind: 'action', id: 'note', label: note ? 'Edit note' : 'Add note', run: () => setNoting(day) }], edits),
      x: box.left,
      y: box.bottom,
      back: document.activeElement,
    })
  }
  const openMenu = (id: string, at: { x: number; y: number }) => {
    const bio = month.bios.find((one) => one.id === id)
    const post = month.posts.find((one) => one.id === id)
    if (!post && !bio) return
    see({ selected: id })
    const items = bio ? bioMenu(month, bio, edits, () => setPrompt({ name: NEW_BIO, day: bio.day, pick: (day) => moveBio(bio, day, bio.day), ...at })) : postMenu(month, post!, edits, () => setPrompt({ name: post!.title, day: post!.day, pick: (day) => move(post!, day, post!.day), ...at }))
    setMenu({ label: bio ? NEW_BIO : post!.title, items, ...at, back: root.current?.querySelector(`[data-post="${CSS.escape(id)}"]`) ?? null })
  }

  const onKey = (event: KeyboardEvent<HTMLElement>) => {
    const at = event.target as HTMLElement
    if (!at.matches('[data-day], [data-post]')) return
    if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
      if (month.undoMove()) {
        event.preventDefault()
        event.stopPropagation()
      }
      return
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || (feed && event.key !== 'Enter')) return
    const post = shown.find(({ id }) => id === at.dataset.post)
    const bio = month.bios.find(({ id }) => id === at.dataset.post)
    if (!post || post.day !== null) {
      const { day } = current
      const side = words.rtl ? -1 : 1
      const step = { ArrowLeft: -side, ArrowRight: side, ArrowUp: -7, ArrowDown: 7 }[event.key]
      if (event.altKey) {
        if ((!post && !bio) || step === undefined) return
        event.preventDefault()
        if (edits.limit !== null || post?.fixed) return
        const to = addDays(day, step)
        if (bio) moveBio(bio, to)
        else move(post!, to)
        go({ day: to, post: bio ? bioId(to) : post!.id })
        return
      }
      const stops = stopsOn(day)
      const index = stops.indexOf(at.dataset.post ?? '')
      const week = (weekdayOf(day) - month.weekStarts + 7) % 7
      let to: Stop | undefined
      if (event.key === 'ArrowDown' && stops[index + 1]) to = { day, post: stops[index + 1]! }
      else if (event.key === 'ArrowUp' && index >= 0) to = { day, post: stops[index - 1] ?? null }
      else if (step !== undefined) to = { day: addDays(day, step), post: null }
      else if (event.key === 'Home') to = { day: addDays(day, -week), post: null }
      else if (event.key === 'End') to = { day: addDays(day, 6 - week), post: null }
      else if (event.key === 'PageUp' || event.key === 'PageDown') {
        event.preventDefault()
        return go({ day: `${addMonths(month.month, event.key === 'PageUp' ? -1 : 1)}-01`, post: null }, true)
      }
      if (to) {
        event.preventDefault()
        return go(to)
      }
    }
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (bio && event.key === 'Enter') month.openBio(bio)
    else if (post && (plain || event.key === 'Enter')) month.open(post.id)
    else if (post || bio) see({ selected: (post ?? bio)!.id })
    else openDayMenu(current.day, at.getBoundingClientRect())
  }
  const onContextMenu = (event: MouseEvent) => {
    const card = (event.target as Element).closest<HTMLElement>('[data-post]')
    if (!card) return
    event.preventDefault()
    const box = card.getBoundingClientRect()
    openMenu(card.dataset.post!, event.clientX === 0 && event.clientY === 0 ? { x: box.left, y: box.bottom } : { x: event.clientX, y: event.clientY })
  }

  const counts = countsOf(feed ? shown.filter(({ day }) => day !== null && monthOf(day) === month.month) : shown)
  const undated = on(null)
  const none = plain ? 'No day' : 'No day yet'
  const card = (post: Post, tabbed: boolean) => (
    <Card
      key={post.id}
      post={post}
      tabbed={tabbed}
      selected={plain ? undefined : post === month.selected}
      lifted={drag?.id === post.id}
      onPress={() => {
        if (plain) return month.open(post.id)
        if (post.day) setStop({ day: post.day, post: post.id })
        see({ selected: post.id })
      }}
      onOpen={plain ? undefined : () => month.open(post.id)}
    />
  )
  const carried = drag && [...month.posts, ...month.bios].find(({ id }) => id === drag.id)

  return (
    <>
      <div className={cn('cal-stage', drag && 'is-dragging')} ref={root} role="presentation" onKeyDown={onKey} onContextMenu={onContextMenu}>
        <div className="tv-view cal-view" ref={port}>
          <header className="tv-head">
            {/* The days of an Arabic month run to the left, and its arrows with them (Google Calendar in Arabic). */}
            <h1 className="w-page-title tv-title cal-month" dir={words.rtl ? 'rtl' : 'ltr'}>
              <Bidi>{words.month(month.month)}</Bidi>
              <span className="cal-turn">
                <Turn label="Previous month" onPress={() => see({ month: addMonths(month.month, -1), day: null })}>
                  <Back size={18} />
                </Turn>
                <Turn label="Next month" onPress={() => see({ month: addMonths(month.month, 1), day: null })}>
                  <On size={18} />
                </Turn>
              </span>
            </h1>
            {plain ? null : (
              <>
                <select className="ed-control" aria-label="Month or Feed" value={look.as} onChange={(event) => see({ as: event.target.value as typeof look.as })}>
                  <option value="month">Month</option>
                  <option value="feed">Feed</option>
                </select>
                <select className="ed-control" aria-label="Platform" value={look.platform ?? ''} onChange={(event) => see({ platform: event.target.value || null })}>
                  <option value="">All platforms</option>
                  {POST_PLATFORMS.map(({ id, label }) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
                {month.ideas.length > 0 ? (
                  <select className="ed-control cal-ideas" aria-label="Idea" value={look.idea ?? ''} onChange={(event) => see({ idea: event.target.value || null })}>
                    <option value="">All ideas</option>
                    {month.ideas.map((idea) => (
                      <option key={idea} value={idea}>
                        {idea}
                      </option>
                    ))}
                  </select>
                ) : null}
                <MenuButton name="Post" className="ed-control--accent" items={() => kindRows(start(null))}>
                  <PlusIcon size={14} />
                  Post
                </MenuButton>
              </>
            )}
          </header>
          {ready && !plain ? (
            <p className="w-meta tv-counts">
              <span className="tv-counts__all">{counts[0]}</span>
              {counts.slice(1).map((count) => ` · ${count}`)}
            </p>
          ) : null}
          {feed ? (
            <Suspense fallback={null}>{ready ? <MonthFeed key={month.month} month={month} onPress={(id) => see({ selected: id })} /> : null}</Suspense>
          ) : (
            <div className="cal-grid" role="grid" aria-label={words.month(month.month)} dir={words.rtl ? 'rtl' : 'ltr'}>
              <div className="cal-week cal-week--names" role="row">
                {weeks[0]!.map((day) => (
                  <Words key={day} role="columnheader" className="w-label cal-name">
                    {words.weekday(day)}
                  </Words>
                ))}
              </div>
              {weeks.map((week) => (
                <div key={week[0]} className="cal-week" role="row">
                  {week.map((day, index) => {
                    const posts = on(day)
                    const all = look.day === day
                    const bio = bioOn(day)
                    const visible = visibleOf(posts.length, all, bio)
                    const outside = monthOf(day) !== month.month
                    const note = month.notes[day]
                    const here = current.day === day
                    const named = day.endsWith('-01') || (outside && index === 0 && day < month.month)
                    return (
                      <div
                        key={day}
                        role="gridcell"
                        data-day={day}
                        tabIndex={here && current.post === null ? 0 : -1}
                        aria-label={[words.day(day), note, bio && NEW_BIO, plain ? posts.length > 0 && plain.counted(posts.length) : countsOf(posts)[0]].filter(Boolean).join(', ')}
                        aria-current={day === month.today ? 'date' : undefined}
                        className={cn('cal-day', outside && 'is-outside', drag && drag.over === day && 'is-over')}
                        onFocus={({ target }) => target.matches('[data-day], [data-post]') && setStop({ day, post: target.dataset.post ?? null })}
                      >
                        <div className="cal-day__head">
                          <Words className={cn('w-meta cal-number', named && 'is-named', day === month.today && 'is-today')}>{named ? words.short(day) : words.number(day)}</Words>
                          {noting === day ? (
                            <NoteField
                              note={note ?? ''}
                              label={`Note on ${words.day(day)}`}
                              onDone={(typed) => {
                                setNoting(null)
                                if (typed !== null) month.note(day, typed)
                                go({ day, post: null })
                              }}
                            />
                          ) : note ? (
                            <button type="button" tabIndex={-1} className="w-meta cal-note" {...autoDir(note)} {...edits.press(() => setNoting(day))}>
                              {note}
                            </button>
                          ) : null}
                          <button type="button" tabIndex={-1} className="cal-add" aria-label={plain ? `New note on ${words.day(day)}` : `New post on ${words.day(day)}`} aria-haspopup="menu" {...edits.press((event) => openDayMenu(day, event.currentTarget.getBoundingClientRect()))}>
                            <PlusIcon size={14} />
                          </button>
                        </div>
                        {bio ? (
                          <button type="button" data-post={bio.id} tabIndex={here && current.post === bio.id ? 0 : -1} aria-pressed={bio.id === look.selected} className={cn('cal-card cal-card--do', bio.id === look.selected && 'is-selected', drag?.id === bio.id && 'is-lifted')} onClick={() => { setStop({ day, post: bio.id }); see({ selected: bio.id }) }} onDoubleClick={() => month.openBio(bio)}>
                            <CardWords post={bio} />
                          </button>
                        ) : null}
                        {ready ? posts.slice(0, visible).map((post) => card(post, here && current.post === post.id)) : null}
                        {posts.length > visibleOf(posts.length, false, bio) ? (
                          <button type="button" tabIndex={-1} className="w-meta cal-more" dir="ltr" aria-expanded={all} onClick={() => see({ day: all ? null : day })}>
                            {all ? 'Less' : `${posts.length - visible} more`}
                          </button>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
        {feed ? null : (
          <section className={cn('cal-tray', drag && drag.over === null && 'is-over')} data-day="none" aria-label={none}>
            <button type="button" className="cal-tray__head" aria-expanded={look.tray} onClick={() => see({ tray: !look.tray })}>
              {look.tray ? <ChevronDownIcon size={14} /> : <ChevronRightIcon size={14} />}
              {none}
              <span className="w-meta">{undated.length}</span>
            </button>
            {look.tray && undated.length > 0 ? <div className="cal-tray__posts" dir={words.rtl ? 'rtl' : 'ltr'}>{undated.map((post) => card(post, true))}</div> : null}
          </section>
        )}
      </div>
      {drag && carried ? (
        <div className="cal-card cal-carried" aria-hidden="true" style={{ insetInlineStart: drag.x, insetBlockStart: drag.y }}>
          <div dir={words.rtl ? 'rtl' : 'ltr'}>
            <CardWords post={carried} />
          </div>
        </div>
      ) : null}
      <p className="w-visually-hidden" aria-live="polite">
        {said}
      </p>
      {menu ? (
        <ContextMenu
          label={menu.label}
          items={menu.items}
          x={menu.x}
          y={menu.y}
          opensAtPointer
          onClose={() => {
            if (menu.back instanceof HTMLElement) menu.back.focus({ preventScroll: true })
            setMenu(null)
          }}
        />
      ) : null}
      {prompt ? (
        <DayPrompt
          at={prompt}
          label={`Day of “${prompt.name}”`}
          value={prompt.day}
          onPick={prompt.pick}
          onDone={() => setPrompt(null)}
        />
      ) : null}
    </>
  )
}

/** How many of a day's posts are drawn: both of two, and the first of more until the day is opened. A new
 *  bio has the place of one. */
const visibleOf = (count: number, all: boolean, bio?: NewBio) => (all || count + (bio ? 1 : 0) <= FULL ? count : FULL - 1)

function Turn({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <Tooltip label={label}>
      <button type="button" className="cal-turn__button" aria-label={label} onClick={onPress}>
        {children}
      </button>
    </Tooltip>
  )
}

export function CardWords({ post }: { post: Post | NewBio }) {
  if (!('stage' in post))
    return (
      <>
        <span className="cal-card__title">{NEW_BIO}</span>
        <span className="w-meta cal-card__line" dir="ltr">
          {post.place}
        </span>
      </>
    )
  const approved = post.stage.id === 'approved'
  // Every stage but the first, which is the rest, as they are counted over the month.
  const said = post.stage !== POST_STAGES[0]
  return (
    <>
      <Words className="cal-card__title">
        {post.title}
      </Words>
      <span className="w-meta cal-card__line" dir="ltr">
        {post.place}
      </span>
      {post.idea !== null || said || post.unsaved ? (
        <span className="w-meta cal-card__line cal-card__last" dir={sideOf([post.title]) ?? 'ltr'}>
          {post.idea !== null ? (
            <Words className="cal-card__idea">
              {post.idea}
            </Words>
          ) : null}
          {post.unsaved ? <span className="cal-card__fact">Unsaved</span> : null}
          {said && !approved ? <span className="cal-card__fact">{post.stage.label}</span> : null}
          {approved ? (
            <span className="cal-card__fact" role="img" aria-label={post.stage.label}>
              <CheckIcon size={12} />
            </span>
          ) : null}
        </span>
      ) : null}
    </>
  )
}

function Card({ post, tabbed, selected, lifted, onPress, onOpen }: { post: Post; tabbed: boolean; selected: boolean | undefined; lifted: boolean; onPress: () => void; onOpen: (() => void) | undefined }) {
  return (
    <button type="button" dir={sideOf([post.title])} data-post={post.id} data-fixed={post.fixed || undefined} tabIndex={tabbed ? 0 : -1} aria-pressed={selected} className={cn('cal-card', selected && 'is-selected', lifted && 'is-lifted')} onClick={onPress} onDoubleClick={onOpen}>
      <CardWords post={post} />
    </button>
  )
}

/** A day's note, typed in its place. Return and leaving keep it; Escape leaves it as it was. */
function NoteField({ note, label, onDone }: { note: string; label: string; onDone: (typed: string | null) => void }) {
  const [typed, setTyped] = useState(note)
  const field = useRef<HTMLInputElement>(null)
  const done = useRef(false)
  const finish = (value: string | null) => {
    if (done.current) return
    done.current = true
    onDone(value)
  }
  useEffect(() => field.current?.focus(), [])
  return (
    <input
      ref={field}
      type="text"
      className="ed-input cal-note-field"
      aria-label={label}
      {...fieldDir(typed)}
      value={typed}
      onChange={(event) => setTyped(event.target.value)}
      onBlur={() => finish(typed)}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Enter') finish(typed)
        else if (event.key === 'Escape') finish(null)
        event.stopPropagation()
      }}
    />
  )
}
