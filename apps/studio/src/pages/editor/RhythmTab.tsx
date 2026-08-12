import { type Section } from '@katib/core'
import { Bidi } from '@katib/ui'
import { analyzeSectionsRhythm } from './rhythm'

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

export function RhythmTab({ sections }: RhythmTabProps) {
  const perSection = analyzeSectionsRhythm(sections)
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
