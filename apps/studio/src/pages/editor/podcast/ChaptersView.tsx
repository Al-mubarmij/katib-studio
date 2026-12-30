/**
 * CHAPTERS (ADR 0238 P-4a), under an episode's Deliverables: every part of it is a row with a tick,
 * the time it starts in the finished file, its title and how long it runs. Until the times are the
 * file's own each is worked out from the planned lengths and marked ≈. They come from the editor's
 * markers (`ChapterWindows.tsx`), or a few are typed and the rest move between them.
 *
 * A press on a row selects it and the Inspector shows it; Return keeps its estimate; a press on its
 * time types one. The rows' keyboard is the season's (`rowGrid.ts`), and Tab goes to a row's time, where a
 * digit begins it and the arrows go to the next one's: an editor types down the list as they listen.
 *
 * Precedent: `reference/patterns/chapters.md` (drawings 02, 04 and 05); on a phone
 * `reference/patterns/the-instruments-on-a-phone.md`.
 */
import { Suspense, lazy, useId, useRef, useState } from 'react'
import { autoDir, passageLang, sideOf, Words, whole } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { FactsDot } from '@/shared/FactsDot'
import { FailedLine } from '@/shared/NoticeToast'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { useCompactShell } from '@/shared/useCompactShell'
import { useRowGrid } from '../typeViews/rowGrid'
import { FinishedLength, Typed } from './TypedTime'
import { NOT_READY } from './show'
import { BEFORE_ABOVE, BEFORE_LAST, NEEDS_TITLE, NOT_COPIED, countOf, startsLate, useChapters, type Chapter, type Chapters } from './useChapters'
import './podcast.css'
import './chapters.css'

const Phone = lazy(() => import('./PhoneChapters').then((m) => ({ default: m.PhoneChapters })))
const TimesFromTheCut = lazy(() => import('./ChapterWindows').then((m) => ({ default: m.TimesFromTheCut })))
const NewChapter = lazy(() => import('./ChapterWindows').then((m) => ({ default: m.NewChapter })))

export function ChaptersView({ title, phone }: { title: string; phone: { back: TopBarBack } }) {
  const { activeDocument } = useStudio()
  const compact = useCompactShell()
  if (!activeDocument) return null
  return compact ? (
    <Suspense fallback={null}>
      <Phone key={activeDocument.id} title={title} back={phone.back} />
    </Suspense>
  ) : (
    <Desk key={activeDocument.id} title={title} />
  )
}

const nothing = () => {}

function Desk({ title }: { title: string }) {
  const of = useChapters()
  const edits = useWrites()
  const copy = useRef<HTMLButtonElement>(null)
  const notReady = useId()
  const [reading, setReading] = useState(false)
  const [adding, setAdding] = useState(false)
  const [failed, setFailed] = useState(false)
  const grid = useRowGrid({ rows: of?.rows ?? [], movable: false, onMove: nothing, scroller: () => null, say: nothing, onPick: (id) => of?.pick(id), onOpen: edits.act((id) => of?.keep(id)) })
  if (!of) return null
  const { rows, selected, ready } = of
  const side = sideOf(rows.map(({ title }) => title))
  return (
    <div className="ch-view">
      <header className="ch-head">
        <h1 className="w-page-title ch-title">{title}</h1>
        {of.estimated ? (
          <button
            type="button"
            className="ed-control"
            {...edits.press(() => {
              of.keep()
              // It goes with the last estimate, and the keyboard goes on.
              copy.current?.focus()
            })}
          >
            Keep these times
          </button>
        ) : null}
        <Tooltip label={ready ? undefined : NOT_READY}>
          <button
            ref={copy}
            type="button"
            className="ed-control"
            aria-disabled={!ready || undefined}
            aria-describedby={ready ? undefined : notReady}
            onClick={() => ready && void of.copy().then((copied) => setFailed(!copied))}
          >
            Copy
          </button>
        </Tooltip>
        <span id={notReady} hidden>
          {NOT_READY}
        </span>
        <button type="button" className="ed-control ed-control--accent" aria-haspopup="dialog" {...edits.press(() => setReading(true))}>
          Times from the cut…
        </button>
      </header>
      <FailedLine why={failed && NOT_COPIED} className="ch-failed" />
      <Counts of={of} />
      {rows.length === 0 ? (
        <p className="w-empty">No parts yet.</p>
      ) : (
        <table className="ep-table ch-table" role="grid" aria-label={title} aria-readonly="true">
          <colgroup>
            <col className="ch-col--tick" />
            <col className="ch-col--time" />
            <col />
            <col className="ch-col--runs" />
          </colgroup>
          <thead>
            <tr>
              <td />
              {['Time', 'Chapter', 'Runs'].map((label, at) => (
                <th key={label} scope="col" dir={at === 1 ? side : undefined} className="w-label ep-colhead ch-colhead">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody ref={grid.body}>
            {rows.map((chapter, index) => (
              <Row key={chapter.id} of={of} chapter={chapter} current={chapter === selected} side={side} props={grid.row(chapter, index, chapter === selected, chapter === selected)} />
            ))}
          </tbody>
        </table>
      )}
      <button type="button" className="ed-control ch-new" aria-haspopup="dialog" {...edits.press(() => setAdding(true))}>
        New chapter…
      </button>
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
    </div>
  )
}

/** "≈ 47:33 long · 7 chapters", the length a field once it is pressed, and what is wrong with the
 *  first and the last of them over and under it. */
function Counts({ of }: { of: Chapters }) {
  return (
    <>
      {of.startsAt ? <p className="w-meta ch-wrong">{startsLate(of.startsAt)}</p> : null}
      <div className="w-meta ch-counts">
        <FinishedLength of={of} />
        <FactsDot />
        {countOf(of.ticked.length)}
      </div>
      {of.short ? <p className="w-meta ch-wrong">{BEFORE_LAST}</p> : null}
    </>
  )
}

function Row({ of, chapter, current, side, props }: { of: Chapters; chapter: Chapter; current: boolean; side: 'ltr' | 'rtl' | undefined; props: ReturnType<ReturnType<typeof useRowGrid>['row']> }) {
  const edits = useWrites()
  const why = useId()
  const { id, title, titled, job } = chapter
  const stop = current ? 0 : -1
  return (
    <tr {...props}>
      <td className="ep-cell ch-cell--tick">
        <label className="ch-tick" {...edits.around}>
          <input
            type="checkbox"
            checked={chapter.chapter}
            tabIndex={stop}
            aria-label={`“${title}” is a chapter`}
            {...edits.tick((event) => of.set(id, event.target.checked), !titled)}
            aria-describedby={edits.described(titled ? undefined : why)}
          />
        </label>
      </td>
      <td className="ep-cell ch-cell--time">
        {chapter.chapter ? (
          <Typed
            id={`ch-row-${id}`}
            name={`Time of “${title}”`}
            shown={chapter.at}
            quiet={!chapter.known}
            planned={chapter.known ? chapter.time! : undefined}
            placeholder={chapter.at ?? ''}
            as={of.timeAs(id)}
            onKeep={(seconds) => of.setTime(id, seconds)}
            onArrow={(from, by) => {
              const times = [...from.closest('tbody')!.querySelectorAll<HTMLElement>('.ch-typed')]
              const to = times[times.indexOf(from) + by]
              if (!to) return
              of.pick(to.closest('tr')!.dataset.reorderRow!)
              to.focus()
            }}
            tabIndex={stop}
          />
        ) : null}
      </td>
      <th scope="row" className="ep-cell ch-cell--title" dir={side}>
        <span className="ch-name" {...autoDir(title)}>
          {job ? (
            <Words className="ed-section-marker" lang={passageLang(job) ?? 'en'}>
              {job}
            </Words>
          ) : null}
          <span className={chapter.chapter ? 'w-row-title' : 'w-value ch-off'}>{whole(title)}</span>
        </span>
        {titled ? null : (
          <span id={why} className="w-meta ch-why">
            {NEEDS_TITLE}
          </span>
        )}
        {chapter.before ? <span className="w-meta ch-why ch-wrong">{BEFORE_ABOVE}</span> : null}
      </th>
      <td className="w-meta ep-cell ch-cell--time">{chapter.lasts}</td>
    </tr>
  )
}
