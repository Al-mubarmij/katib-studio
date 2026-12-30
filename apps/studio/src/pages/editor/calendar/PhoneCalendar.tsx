/**
 * THE CALENDAR ON A PHONE (ADR 0258): the month as days with a dot for each post, and under it the
 * posts themselves, from the day tapped to the end of the month, then those with no day. A tap opens
 * a post. A held press lifts it, to be carried to a day above; let go in its place, its menu opens,
 * with Move to… and Stage. + starts a post on the day tapped.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md` (step 5: a phone's day, tapped, and its list).
 */
import { Suspense, lazy, useRef, useState } from 'react'
import { addMonths, monthOf, weeksOf, type Day, type WeekStart } from '@katib/core/posts'
import { POST_PLATFORMS } from '@katib/packs/posts'
import { Bidi, cn, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { CreateButton } from '@/pages/phone/CreateButton'
import { ChevronLeftIcon, ChevronRightIcon } from '@/shared/icons'
import { PhoneField } from '@/shared/phone/controls'
import { Facts, ListRow, PlainList } from '@/shared/phone/rows'
import { BarIconButton, type TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { ContextMenu } from '../ContextMenu'
import { EmptyLine, InstrumentScreen, PlainHeading } from '../deliverables/phoneInstrument'
import type { MenuBarItem } from '../MenuBar'
import { useType } from '../typeParts'
import { Picker } from '../typeViews/Picker'
import { useDayDrag } from './dayDrag'
import { DayPrompt } from './DayField'
import { useMonth } from './month'
import { countsOf, inView, NEW_BIO, type NewBio, type Post } from './monthActs'
import { WEEK_STARTS } from './PostFacts'
import { bioMenu, postMenu } from './postMenu'
import { greyed, kindRows, newPost } from './startPost'
import './calendar.css'

const MonthFeed = lazy(() => import('./MonthFeed').then((m) => ({ default: m.MonthFeed })))
const AS = [
  { id: 'month', label: 'Month' },
  { id: 'feed', label: 'Feed' },
] as const

/** A day shows a dot for each of its posts, three at most. */
const DOTS = 3

export function PhoneCalendar({ back }: { back: TopBarBack }) {
  const studio = useStudio()
  const acts = useType()?.acts
  const month = useMonth()
  const edits = useWrites()
  const { look, see, words, ready } = month
  const feed = look.as === 'feed'
  const root = useRef<HTMLDivElement>(null)
  const [held, setHeld] = useState<{ post: Post | NewBio; row: HTMLElement | null; x: number; y: number } | null>(null)
  const [prompt, setPrompt] = useState<{ post: Post | NewBio; x: number; y: number } | null>(null)
  const [noting, setNoting] = useState<string | null>(null)
  const [said, setSaid] = useState('')

  const shown = inView(month)
  const on = (day: Day | null) => shown.filter((post) => post.day === day)
  const bioOn = (day: Day) => month.bios.find((bio) => bio.day === day)
  const weeks = weeksOf(month.month, month.weekStarts)
  const day = look.day !== null && monthOf(look.day) === month.month ? look.day : monthOf(month.today) === month.month ? month.today : `${month.month}-01`
  // The day tapped, whether or not anything is on it, then the days after it that have something.
  const days = weeks.flat().filter((one) => monthOf(one) === month.month && (one === day || (one > day && (on(one).length > 0 || bioOn(one) || month.notes[one] !== undefined))))
  const undated = on(null)

  const either = (id: string) => month.posts.find((one) => one.id === id) ?? month.bios.find((one) => one.id === id)
  const nameOf = (one: Post | NewBio) => ('title' in one ? one.title : NEW_BIO)
  const move = (one: Post | NewBio, to: Day | null, from?: Day | null) => {
    if ('title' in one) month.move(one.id, to, { from })
    // A bio with no day is the one the account has already, so it is put on a day or not moved.
    else if (to === null) return
    else month.moveBio(one, to, { from: from ?? undefined })
    setSaid(month.moved(nameOf(one), to))
  }
  const { drag } = useDayDrag({
    root,
    movable: edits.limit === null && !feed,
    scroller: () => document.scrollingElement,
    onDrop: (id, to) => {
      const post = either(id)
      if (post && post.day !== to) move(post, to)
    },
    onHold: (id, at) => {
      const post = either(id)
      if (post) setHeld({ post, row: root.current?.querySelector<HTMLElement>(`[data-post="${CSS.escape(id)}"]`) ?? null, ...at })
    },
  })
  const carried = drag && either(drag.id)

  const rows: MenuBarItem[] = [
    edits.row({ kind: 'action', id: 'calendar.note', label: month.notes[day] ? `Edit note on ${words.short(day)}` : `Add note on ${words.short(day)}`, run: () => setNoting(month.notes[day] ?? '') }),
    { kind: 'submenu', id: 'calendar.week', label: 'Week starts on', items: WEEK_STARTS.map(({ id, label }) => edits.row({ kind: 'action', id: `calendar.week.${id}`, label, checked: Number(id) === month.weekStarts, run: () => month.setWeekStarts(Number(id) as WeekStart) })) },
    edits.row({ kind: 'action', id: 'calendar.send', label: 'Send a page…', run: () => acts?.showOver('send') }),
  ]
  const turn = (by: number) => see({ month: addMonths(month.month, by), day: null })
  const bioRow = (bio: NewBio) => (
    <div key={bio.id} data-post={bio.id} className={cn('cal-row', drag?.id === bio.id && 'is-lifted')} role="presentation">
      <ListRow glyph={<span className="cal-row__hour" />} title={NEW_BIO} detail={<Facts facts={[bio.place]} />} onPress={() => month.openBio(bio)} />
    </div>
  )
  const underTitle = (post: Post) => [post.place, ...(post.pinned ? ['Pinned'] : []), ...(post.unsaved ? ['Unsaved'] : [])]
  const row = (post: Post) => (
    <div key={post.id} data-post={post.id} className={cn('cal-row', drag?.id === post.id && 'is-lifted')} role="presentation">
      <ListRow
        glyph={<span className="cal-row__hour">{post.hour && words.hour(post.hour)}</span>}
        title={post.title}
        detail={<Facts facts={underTitle(post)} />}
        value={post.stage.label}
        label={[post.title, ...(post.hour ? [words.hour(post.hour)] : []), ...underTitle(post), post.stage.label].join(', ')}
        onPress={() => month.open(post.id)}
      />
    </div>
  )

  return (
    <InstrumentScreen
      title={words.month(month.month)}
      back={back}
      actions={
        <>
          {/* The days of an Arabic month run to the left, and its arrows with them. */}
          {([-1, 1] as const).map((left) => {
            const by = words.rtl ? -left : left
            const Icon = left < 0 ? ChevronLeftIcon : ChevronRightIcon
            return <BarIconButton key={left} label={by < 0 ? 'Previous month' : 'Next month'} icon={<Icon size={24} />} onPress={() => turn(by)} />
          })}
        </>
      }
      rows={rows}
      helpTopic="calendar"
    >
      <div ref={root} className="cal-phone">
        {feed ? null : (
          <div className="cal-dots" dir={words.rtl ? 'rtl' : 'ltr'}>
            <div className="cal-dots__week" aria-hidden="true">
              {weeks[0]!.map((one) => (
                <Words key={one} className="w-meta cal-dots__name">
                  {words.weekday(one, true)}
                </Words>
              ))}
            </div>
            {weeks.map((week) => (
              <div key={week[0]} className="cal-dots__week">
                {week.map((one) => {
                  const posts = on(one)
                  return (
                    <button
                      key={one}
                      type="button"
                      data-day={one}
                      className={cn('cal-dot-day', monthOf(one) !== month.month && 'is-outside', one === month.today && 'is-today', one === day && 'is-shown', drag?.over === one && 'is-over')}
                      aria-label={[words.day(one), month.notes[one], bioOn(one) && NEW_BIO, countsOf(posts)[0]].filter(Boolean).join(', ')}
                      aria-pressed={one === day}
                      aria-current={one === month.today ? 'date' : undefined}
                      onClick={() => see({ day: one, month: monthOf(one) })}
                    >
                      {words.number(one)}
                      <span className="cal-dot-day__dots" aria-hidden="true">
                        {[...(bioOn(one) ? [bioOn(one)!] : []), ...posts].slice(0, DOTS).map(({ id }) => (
                          <span key={id} />
                        ))}
                      </span>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        )}
        <div className="tv-phone__pickers">
          <Picker label="Month or Feed" value={AS.find(({ id }) => id === look.as)!.label} rows={AS} onChoose={(id) => see({ as: id as typeof look.as })} />
          <Picker label="Platform" value={POST_PLATFORMS.find(({ id }) => id === look.platform)?.label ?? 'All platforms'} rows={[{ id: '', label: 'All platforms' }, ...POST_PLATFORMS]} onChoose={(id) => see({ platform: id || null })} />
          {month.ideas.length > 0 ? <Picker label="Idea" value={look.idea ?? 'All ideas'} rows={[{ id: '', label: 'All ideas' }, ...month.ideas.map((idea) => ({ id: idea, label: idea }))]} onChoose={(id) => see({ idea: id || null })} /> : null}
        </div>
        {ready && feed ? (
          <Suspense fallback={null}>
            <MonthFeed key={month.month} month={month} onPress={month.open} />
          </Suspense>
        ) : ready ? (
          <>
            {month.posts.length > 0 ? (
              <p className="w-meta tv-phone__counts">
                <Facts facts={countsOf(shown)} />
              </p>
            ) : null}
            {days.map((one) => (
              <section key={one} data-day={one} aria-label={words.day(one)}>
                <PlainHeading text={words.day(one)}>
                  <span>
                    {words.day(one)}
                    {month.notes[one] && !(one === day && noting !== null) ? (
                      <>
                        {' · '}
                        <Bidi>{month.notes[one]}</Bidi>
                      </>
                    ) : null}
                  </span>
                </PlainHeading>
                {one === day && noting !== null ? (
                  <PhoneField
                    label={`Note on ${words.day(one)}`}
                    labelHidden
                    enterKeyHint="done"
                    inputRef={(field) => field?.focus()}
                    value={noting}
                    onChange={setNoting}
                    onReturn={() => (document.activeElement as HTMLElement).blur()}
                    onBlur={() => {
                      month.note(one, noting)
                      setNoting(null)
                    }}
                  />
                ) : null}
                {on(one).length > 0 || bioOn(one) ? (
                  <PlainList label={words.day(one)}>
                    {[bioOn(one)].map((bio) => bio && bioRow(bio))}
                    {on(one).map(row)}
                  </PlainList>
                ) : <EmptyLine>No posts on this day.</EmptyLine>}
              </section>
            ))}
            {undated.length > 0 || drag ? (
              <section data-day="none" className={cn(drag?.over === null && 'cal-tray is-over')} aria-label="No day yet">
                <PlainHeading>No day yet</PlainHeading>
                <PlainList label="No day yet">{undated.map(row)}</PlainList>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
      {drag && carried ? (
        <div className="cal-card cal-carried" aria-hidden="true" style={{ insetInlineStart: drag.x, insetBlockStart: drag.y }}>
          <Words className="cal-card__title">{nameOf(carried)}</Words>
          <span className="w-meta cal-card__line" dir="ltr">{carried.place}</span>
        </div>
      ) : null}
      <p className="w-visually-hidden" aria-live="polite">
        {said}
      </p>
      {held ? <ContextMenu label={nameOf(held.post)} items={'title' in held.post ? postMenu(month, held.post, edits, () => setPrompt(held)) : bioMenu(month, held.post, edits, () => setPrompt(held))} x={0} y={0} lift={held.row} onClose={() => setHeld(null)} /> : null}
      {prompt ? (
        <DayPrompt at={prompt} label={`Day of “${nameOf(prompt.post)}”`} value={prompt.post.day} onPick={(to) => move(prompt.post, to, prompt.post.day)} onDone={() => setPrompt(null)} />
      ) : null}
      <CreateButton label="New post" menuTitle={words.day(day)} items={() => greyed(kindRows((formatId) => acts && void newPost(studio, acts.goToSection, formatId, { day, idea: look.idea }), true), edits)} />
    </InstrumentScreen>
  )
}
