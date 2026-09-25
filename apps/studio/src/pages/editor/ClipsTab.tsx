import { useMemo } from 'react'
import { countWords, type Section } from '@katib/core'
import { autoDir } from '@katib/ui'
import './clips.css'

/**
 * The Clips tab (surface brief 002) — the studio's MARKER PANEL: every moment marked
 * as a Short, listed in one place, one click from the page it lives on. Premiere's
 * markers panel and Final Cut's keyword browser are the same idea: you mark while you
 * work, and later you want the marks as a list.
 *
 * One row per marked section — its title, its opening line, an honest word count, and
 * its own estimated duration — in DOCUMENT order (custom ordering comes later, with
 * lanes). The whole row is a button, so it is keyboard-operable, and clicking it takes
 * the same jump path the binder rows take (`onNavigate` → the page's scroll-to-section).
 *
 * The duration is the SAME speaking clock every other surface reads, scoped to the one
 * section and shown as `m:ss` because a short is a sub-minute object (ADR 0030). It is
 * handed in rather than computed here: this panel is given sections, and the pace is a
 * fact about the document and its Format.
 *
 * It shows nothing but a plain sentence when nothing is marked: a marker panel with no
 * markers is not a problem to report, it is just a panel with nothing in it yet.
 *
 * Precedent: research/marker-panels-and-selects-reels.md — Premiere's Markers panel and
 * Final Cut's Keyword Collections browser, the flat marker-list form this tab transcribes.
 */
interface ClipsTabProps {
  /** Every section of the piece, in document order. The tab picks out the marked ones. */
  sections: Section[]
  /** Reveal this section in the manuscript — the binder's own jump. */
  onNavigate: (id: string) => void
  /**
   * This section's estimated duration as `m:ss`. Absent when the caller has no clock,
   * in which case the row simply does not claim one rather than showing a zero.
   */
  durationFor?: (sectionId: string) => string
}

/**
 * The opening line for a clip row: the first sentence, or the first ~12 words,
 * whichever comes first. Whitespace is collapsed so a line stays a line. (The same
 * shape as the Skim lens's opening line, tuned shorter for the narrower dock.)
 */
function openingLine(body: string): string {
  const text = body.trim().replace(/\s+/g, ' ')
  if (!text) return ''
  const match = text.match(/^.*?[.!?](\s|$)/)
  const sentence = match ? match[0].trim() : text
  const words = sentence.split(' ')
  if (words.length > 12) return `${words.slice(0, 12).join(' ')}…`
  return sentence
}

export function ClipsTab({ sections, onNavigate, durationFor }: ClipsTabProps) {
  // Derived per render from the live sections, so marking or un-marking a section
  // updates this list at once — there is no second copy of the truth to keep in step.
  const clips = useMemo(
    () =>
      sections
        .filter((s) => s.reel === true)
        .map((s) => ({
          id: s.id,
          title: s.title.trim() || 'Untitled section',
          line: openingLine(s.body),
          words: countWords(s.body),
          duration: durationFor?.(s.id) ?? '',
        })),
    [sections, durationFor],
  )

  if (clips.length === 0) {
    return (
      <p className="w-empty ed-clips-empty">
        Nothing marked as a Short yet — mark a moment from the Inspector.
      </p>
    )
  }

  return (
    <div className="ed-clips">
      <p className="w-meta ed-clips-count">
        {clips.length} {clips.length === 1 ? 'Short' : 'Shorts'} marked
      </p>
      <ul className="ed-clips-list">
        {clips.map((clip) => (
          <li key={clip.id} className="ed-clips-item">
            <button
              type="button"
              className="ed-clips-row"
              aria-label={`Open ${clip.title}`}
              onClick={() => onNavigate(clip.id)}
            >
              <span className="w-row-title ed-clips-title" {...autoDir(clip.title)}>
                {clip.title}
              </span>
              {clip.words > 0 ? (
                <span className="w-meta ed-clips-line" {...autoDir(clip.line)}>
                  {clip.line}
                </span>
              ) : (
                <span className="w-meta ed-clips-line is-empty">empty</span>
              )}
              <span className="w-meta ed-clips-words">
                {clip.words} {clip.words === 1 ? 'word' : 'words'}
                {clip.duration ? <span className="ed-clips-clock">{clip.duration}</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
