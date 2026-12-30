/**
 * THE FACTS OF A CHAPTER, IN THE INSPECTOR (ADR 0238 P-4a): its time and its title's length, the
 * two acts on it, and under it the longest title against what each platform shows and what the
 * list has against Apple's own rules. The counts are stated and stop nothing.
 *
 * Precedent: `reference/patterns/chapters.md` (drawings 02 and 04).
 */
import { Suspense, lazy, useId, useState } from 'react'
import { chromeCount, countGraphemes } from '@katib/core'
import { APPLE_CHAPTERS, CHAPTER_TITLES } from '@katib/packs/podcastPlatforms'
import { Bidi, Words } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import { LengthField } from '../typeViews/LengthField'
import { countOf, useChapters, type Chapter, type Chapters } from './useChapters'

const ShiftWindow = lazy(() => import('./ChapterWindows').then((m) => ({ default: m.ShiftWindow })))

/** "Apple Podcasts", "30 of 45 characters". */
export function longestTitles({ ticked }: Chapters): { platform: string; count: string }[] {
  const longest = Math.max(0, ...ticked.map(({ title }) => countGraphemes(title)))
  return longest === 0 ? [] : CHAPTER_TITLES.map(({ platform, cap }) => ({ platform, count: `${longest} of ${cap.max} characters` }))
}

/** What the finished list has against Apple's rules, in words; nothing while a time is an estimate. */
export function appleSays({ ready, ticked, chapters: { length, lengthKnown } }: Chapters) {
  if (!ready) return []
  const minutes = Math.floor((length ?? 0) / 60)
  const short = ticked.filter(({ runs, runsAbout }) => runs !== null && !runsAbout && runs < APPLE_CHAPTERS.seconds)
  const named = new Intl.ListFormat('en', { type: 'conjunction' }).formatToParts(short.map(({ title }) => title))
  return [
    ...(ticked.length < APPLE_CHAPTERS.atLeast ? [<span key="few">{`${countOf(ticked.length)}. Apple asks for ${APPLE_CHAPTERS.atLeast} or more.`}</span>] : []),
    ...(lengthKnown && minutes > 0 && ticked.length * 3600 > APPLE_CHAPTERS.anHour * length!
      ? [<span key="many">{`${ticked.length} chapters in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}. Apple asks for ${APPLE_CHAPTERS.anHour} an hour at most.`}</span>]
      : []),
    ...(short.length > 0
      ? [
          <span key="short">
            {named.map(({ type, value }, at) => (type === 'element' ? <Bidi key={at}>{value}</Bidi> : value))} {short.length === 1 ? 'is' : 'are'} under {APPLE_CHAPTERS.seconds / 60} minutes.
          </span>,
        ]
      : []),
  ]
}

export const titleCount = (chapter: Chapter): string => {
  const many = countGraphemes(chapter.titled ? chapter.title : '')
  return `${chromeCount(many)} ${many === 1 ? 'character' : 'characters'}`
}

/** A chapter's time, typed: the Inspector's row, or a phone's. */
export function TimeField({ of, chapter, place }: { of: Chapters; chapter: Chapter; place: 'card' | 'phone' }) {
  return (
    <LengthField
      key={chapter.id}
      id={`ch-time-${chapter.id}`}
      label="Time"
      planned={chapter.known ? chapter.time! : undefined}
      placeholder={chapter.at ?? ''}
      place={place}
      {...of.timeAs(chapter.id)}
      onKeep={(seconds) => of.setTime(chapter.id, seconds)}
    />
  )
}

export function ChapterFacts() {
  const of = useChapters()
  const edits = useWrites()
  const id = useId()
  const [shifting, setShifting] = useState<Chapter | null>(null)
  if (!of?.selected) return null
  const { selected: chapter } = of
  const apple = appleSays(of)
  const titles = longestTitles(of)
  return (
    <>
      <section className="ed-insp-card" aria-label={chapter.chapter ? 'Chapter' : 'Part'} key={chapter.id}>
        <h3 className="w-card-title ed-insp-card-title">{chapter.chapter ? 'Chapter' : 'Part'}</h3>
        <Words as="div" className="w-subject ed-insp-section-name">
          {chapter.title}
        </Words>
        {chapter.chapter ? <TimeField of={of} chapter={chapter} place="card" /> : null}
        <div className="ed-insp-row">
          <span className="w-label ed-insp-key">Title</span>
          <span className="w-value ed-insp-val">{titleCount(chapter)}</span>
        </div>
        <div className="ch-acts">
          {chapter.chapter ? (
            <button type="button" className="ed-control" aria-haspopup="dialog" {...edits.press(() => setShifting(chapter), !chapter.known)}>
              Shift this and later…
            </button>
          ) : null}
          <button type="button" className="ed-control" onClick={() => of.open(chapter.id)}>
            Open on the page
          </button>
        </div>
      </section>
      {titles.length > 0 ? (
        <section className="ed-insp-card" aria-labelledby={`${id}-longest`}>
          <h3 id={`${id}-longest`} className="w-card-title ed-insp-card-title">
            Longest title
          </h3>
          {titles.map(({ platform, count }) => (
            <div key={platform} className="ed-insp-row">
              <span className="w-label ed-insp-key">{platform}</span>
              <span className="w-value ed-insp-val">{count}</span>
            </div>
          ))}
        </section>
      ) : null}
      {apple.length > 0 ? (
        <section className="ed-insp-card" aria-labelledby={`${id}-apple`}>
          <h3 id={`${id}-apple`} className="w-card-title ed-insp-card-title">
            {APPLE_CHAPTERS.platform}
          </h3>
          {apple.map((says) => (
            <p key={says.key} className="w-meta ch-says">
              {says}
            </p>
          ))}
        </section>
      ) : null}
      {shifting ? (
        <Suspense fallback={null}>
          <ShiftWindow of={of} chapter={shifting} onClose={() => setShifting(null)} />
        </Suspense>
      ) : null}
    </>
  )
}
