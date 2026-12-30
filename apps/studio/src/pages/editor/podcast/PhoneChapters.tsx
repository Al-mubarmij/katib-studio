/**
 * CHAPTERS ON A PHONE (ADR 0238 P-4a, drawing 10): the desk's table as a list of rows, each with its
 * tick and its time, under how long the episode is and the two acts on all of them. A tap opens a
 * part's own screen, with its tick, its time and the acts on it; Copy is in More.
 *
 * Precedent: `reference/patterns/the-instruments-on-a-phone.md` and
 * `reference/patterns/rows-and-lists-on-a-phone.md`, for what `reference/patterns/chapters.md` holds.
 */
import { Suspense, lazy, useState } from 'react'
import { APPLE_CHAPTERS } from '@katib/packs/podcastPlatforms'
import { FailedLine } from '@/shared/NoticeToast'
import { FactRow, SwitchRow } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import '@/pages/phone/propertiesSheet.css'
import { InstrumentScreen } from '../deliverables/phoneInstrument'
import { appleSays, longestTitles, TimeField, titleCount } from './ChapterFacts'
import { FinishedLength } from './TypedTime'
import { NOT_READY } from './show'
import { BEFORE_ABOVE, BEFORE_LAST, NEEDS_TITLE, NOT_COPIED, countOf, startsLate, useChapters, type Chapter, type Chapters } from './useChapters'

const windows = () => import('./ChapterWindows')
const TimesFromTheCut = lazy(() => windows().then((m) => ({ default: m.TimesFromTheCut })))
const NewChapter = lazy(() => windows().then((m) => ({ default: m.NewChapter })))
const ShiftWindow = lazy(() => windows().then((m) => ({ default: m.ShiftWindow })))

export function PhoneChapters({ title, back }: { title: string; back: TopBarBack }) {
  const of = useChapters()
  const edits = useWrites()
  const [openId, setOpenId] = useState<string | null>(null)
  const [reading, setReading] = useState(false)
  const [adding, setAdding] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!of) return null
  const { rows, ready } = of
  const chapter = rows.find(({ id }) => id === openId)
  if (chapter) return <ChapterScreen of={of} chapter={chapter} back={{ accessibleName: backTo(title), onBack: () => setOpenId(null) }} />
  const apple = appleSays(of)
  const titles = longestTitles(of)
  return (
    <InstrumentScreen
      title={title}
      back={back}
      helpTopic="podcast"
      rows={[{ kind: 'action', id: 'chapters.copy', label: 'Copy', disabled: !ready || undefined, disabledReason: ready ? undefined : NOT_READY, run: () => void of.copy().then((copied) => setFailed(!copied)) }]}
    >
      <FailedLine why={failed && NOT_COPIED} className="phone-failed" />
      <div className="ch-phone__head">
        {of.startsAt ? <p className="w-meta ch-wrong">{startsLate(of.startsAt)}</p> : null}
        <div className="w-subject">
          <FinishedLength of={of} />
        </div>
        {of.short ? <p className="w-meta ch-wrong">{BEFORE_LAST}</p> : null}
        <p className="w-meta">{countOf(of.ticked.length)}</p>
        <div className="ch-phone__acts">
          <button type="button" className="ed-control ed-control--accent" aria-haspopup="dialog" {...edits.press(() => setReading(true))}>
            Times from the cut…
          </button>
          {of.estimated ? (
            <button type="button" className="ed-control" {...edits.press(() => of.keep())}>
              Keep these times
            </button>
          ) : null}
        </div>
      </div>
      <ListGroup className="ch-phone__rows">
        {rows.length === 0 ? <ListRow title="No parts yet." className="phone-item--none" /> : null}
        {rows.map((each) => (
          <ListRow
            key={each.id}
            title={each.title}
            titleWraps
            detail={each.before ? BEFORE_ABOVE : each.titled ? undefined : NEEDS_TITLE}
            detailWraps
            checked={each.chapter}
            checkAt="leading"
            value={each.at === null ? undefined : <span className={each.known ? 'ch-known' : undefined}>{each.at}</span>}
            className={each.chapter ? undefined : 'ch-off'}
            onPress={() => {
              of.pick(each.id)
              setOpenId(each.id)
            }}
          />
        ))}
        <ListRow title="New chapter…" tone="act" writes haspopup="dialog" onPress={() => setAdding(true)} />
      </ListGroup>
      {titles.length > 0 ? (
        <ListGroup heading="Longest title">
          {titles.map(({ platform, count }) => (
            <FactRow key={platform} label={platform} value={count} />
          ))}
        </ListGroup>
      ) : null}
      {apple.length > 0 ? (
        <ListGroup heading={APPLE_CHAPTERS.platform}>
          {apple.map((says) => (
            <li key={says.key} className="phone-item phone-item--1 ch-phone__says">
              <div className="phone-item__main">{says}</div>
            </li>
          ))}
        </ListGroup>
      ) : null}
      {adding ? (
        <Suspense fallback={null}>
          <NewChapter of={of} onClose={() => setAdding(false)} />
        </Suspense>
      ) : null}
      {reading ? (
        <Suspense fallback={null}>
          <TimesFromTheCut of={of} onClose={() => setReading(false)} />
        </Suspense>
      ) : null}
    </InstrumentScreen>
  )
}

/** A part's own screen. */
function ChapterScreen({ of, chapter, back }: { of: Chapters; chapter: Chapter; back: TopBarBack }) {
  const [shifting, setShifting] = useState(false)
  return (
    <InstrumentScreen title={chapter.title} back={back} helpTopic="podcast" pushed className="ch-phone">
      <ListGroup>
        <SwitchRow label="Chapter" detail={chapter.titled ? undefined : NEEDS_TITLE} checked={chapter.chapter} disabled={!chapter.titled} onChange={(on) => of.set(chapter.id, on)} />
        {chapter.chapter ? <TimeField of={of} chapter={chapter} place="phone" /> : null}
        <FactRow label="Title" value={titleCount(chapter)} />
      </ListGroup>
      {chapter.before ? <p className="phone-failed ch-wrong">{BEFORE_ABOVE}</p> : null}
      <ListGroup>
        {chapter.chapter ? <ListRow title="Shift this and later…" tone="act" writes haspopup="dialog" disabled={!chapter.known} onPress={() => setShifting(true)} /> : null}
        <ListRow title="Open on the page" tone="act" onPress={() => of.open(chapter.id)} />
      </ListGroup>
      {shifting ? (
        <Suspense fallback={null}>
          <ShiftWindow of={of} chapter={chapter} onClose={() => setShifting(false)} />
        </Suspense>
      ) : null}
    </InstrumentScreen>
  )
}
