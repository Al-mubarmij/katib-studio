import { useMemo, useRef } from 'react'
import { type Section } from '@katib/core'
import { Bidi } from '@katib/ui'
import { analyzeRhythm, type RhythmStats, type SectionRhythm } from './rhythm'

/**
 * Rhythm — the "sentence rhythm strip" (roadmap Phase 2), re-homed to the bottom shelf
 * (ADR 0013). One small bar per sentence, its HEIGHT proportional to that sentence's
 * word count, sections laid out left to right along the shelf: a flat, monotonous
 * rhythm (all bars the same height) or a varied one reads at a glance, the way a
 * waveform does. Wide is the right shape for it — which is exactly why it left the
 * narrow right dock.
 *
 * It is a neutral VISUALISATION, never a verdict (ADR 0004): no colour-coded
 * "good/bad", no score — one soft colour for every bar, only height varies. The writer
 * reads the shape and decides; the tool never tells them it is wrong.
 *
 * Precedent: research/sentence-rhythm-visualization.md, 2026-08-23 section — ProWritingAid's
 * Sentence Length Report ships the exact idiom (one bar per sentence, document order, the
 * same "flat = robotic / varied = music" reading this file's own comment already used). Its
 * neutral, single-colour bars are a deliberate ADR-0004 divergence from that report family's
 * own colour-as-verdict convention, not a gap to close toward the source.
 */
interface RhythmTabProps {
  /** The manuscript's sections, read straight from the active document. */
  sections: Section[]
}

// Bar height scale: a fixed step per word (comparable across sections), with a floor so
// a one-word sentence is still a visible tick, and a cap so a very long sentence cannot
// blow past the shelf. Height is set inline; colour/width come from CSS tokens.
const BAR_STEP_PX = 4
const BAR_MIN_PX = 4
const BAR_MAX_PX = 96

function barHeight(words: number): string {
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
      <div className="ed-rhythm is-empty">
        <p className="w-empty ed-rhythm-empty">Write a few sentences to see the rhythm strip.</p>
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
            {count === 0 ? (
              <p className="w-note ed-rhythm-note">No sentences yet.</p>
            ) : (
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
                    style={{ blockSize: barHeight(words) }}
                    title={plural(words, 'word')}
                    aria-hidden="true"
                  />
                ))}
              </div>
            )}
            <h3 className="w-row-title ed-rhythm-title">
              <Bidi>{title}</Bidi>
            </h3>
            {count > 0 && (
              <p className="w-meta ed-rhythm-stats">
                {plural(count, 'sentence')} · avg {average} · {shortest}–{longest} words
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}
