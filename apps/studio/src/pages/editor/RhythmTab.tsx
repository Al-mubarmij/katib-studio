import { useMemo, useRef } from 'react'
import { type Section } from '@katib/core'
import { Bidi } from '@katib/ui'
import { analyzeRhythm, type RhythmStats, type SectionRhythm } from './rhythm'

/**
 * The Rhythm tab — a "sentence rhythm strip" (roadmap Phase 2). For each section it
 * draws one small bar per sentence, each bar's length proportional to that sentence's
 * word count, so a flat, monotonous rhythm (all bars the same) or a varied one (bars
 * of many lengths) is visible at a glance. Beneath the strip are the plain counts.
 *
 * It is a neutral VISUALISATION, never a verdict (ADR 0004): no colour-coded "good/bad",
 * no score — one soft colour for every bar, only length varies. The writer reads the
 * shape and decides; the tool never tells them it is wrong.
 */
interface RhythmTabProps {
  /** The manuscript's sections, read straight from the active document. */
  sections: Section[]
}

// Bar length scale: a fixed step per word (comparable across sections), with a floor so
// a one-word sentence is still a visible tick, and a cap so a very long sentence cannot
// blow out the narrow dock. Length is set inline; colour/height come from CSS tokens.
const BAR_STEP_PX = 7
const BAR_MIN_PX = 6
const BAR_MAX_PX = 168

function barLength(words: number): string {
  return `${Math.min(BAR_MAX_PX, Math.max(BAR_MIN_PX, words * BAR_STEP_PX))}px`
}

const plural = (n: number, one: string): string => `${n} ${n === 1 ? one : `${one}s`}`

/** One section's cached sentence-rhythm, plus the body it was computed from. */
interface RhythmCacheEntry {
  body: string
  rhythm: RhythmStats
}

export function RhythmTab({ sections }: RhythmTabProps) {
  // The tab re-renders on every keystroke (it reads the live document), but
  // `analyzeRhythm` re-splits a section's whole body into sentences — no reason to
  // redo that for every section when only the one being typed in changed. Cache each
  // section's rhythm by id, keyed on the body it was computed from; only a section
  // whose body actually changed since last render gets re-split. The title is cheap
  // and always taken fresh, so an edited title never shows stale.
  const cacheRef = useRef(new Map<string, RhythmCacheEntry>())

  const perSection = useMemo<SectionRhythm[]>(() => {
    const cache = cacheRef.current
    const seenIds = new Set<string>()
    const next = sections.map((section) => {
      seenIds.add(section.id)
      const cached = cache.get(section.id)
      const rhythm = cached && cached.body === section.body ? cached.rhythm : analyzeRhythm(section.body)
      cache.set(section.id, { body: section.body, rhythm })
      return { id: section.id, title: section.title, rhythm }
    })
    // Drop cache entries for sections that no longer exist, so it doesn't grow
    // unbounded as sections are added/removed over a long session.
    for (const id of cache.keys()) {
      if (!seenIds.has(id)) cache.delete(id)
    }
    return next
  }, [sections])

  const hasAnySentences = perSection.some((s) => s.rhythm.count > 0)

  if (!hasAnySentences) {
    return (
      <div className="ed-rhythm">
        <p className="ed-rhythm-empty">Write a few sentences to see the rhythm strip.</p>
      </div>
    )
  }

  return (
    <div className="ed-rhythm">
      {perSection.map((s) => {
        const { sentences, count, average, shortest, longest } = s.rhythm
        const title = s.title || 'Untitled section'
        return (
          <section key={s.id} className="ed-rhythm-section" aria-label={`Rhythm — ${title}`}>
            <h3 className="ed-rhythm-title">
              <Bidi>{title}</Bidi>
            </h3>
            {count === 0 ? (
              <p className="ed-rhythm-note">No sentences yet.</p>
            ) : (
              <>
                <div
                  className="ed-rhythm-strip"
                  role="img"
                  aria-label={`${plural(count, 'sentence')}; shortest ${shortest}, longest ${longest} words`}
                >
                  {sentences.map((words, i) => (
                    <span
                      // Bars are positional and can repeat word counts, so the index is
                      // the stable key here.
                      key={i}
                      className="ed-rhythm-bar"
                      style={{ inlineSize: barLength(words) }}
                      title={plural(words, 'word')}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="ed-rhythm-stats">
                  {plural(count, 'sentence')} · avg {average} · shortest {shortest} · longest{' '}
                  {longest} words
                </p>
              </>
            )}
          </section>
        )
      })}
    </div>
  )
}
