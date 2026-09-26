import { useMemo, useRef } from 'react'
import { type Format, type Section, countWords } from '@katib/core'
import { autoDir, passageLang } from '@katib/ui'
import { roleLabel } from './InspectorTab'

/**
 * The Skim lens (roadmap Phase 2) — a read-only overview of the whole piece.
 *
 * It collapses every section to just its SHAPE: the scene-marker heading + the
 * opening line of its body + an honest word-count, so the writer can read the
 * arc of the piece at a glance and then drop straight back into it. It is a
 * DERIVED VIEW over the one continuous page (ADR 0003) — never a mode that gates
 * editing: the same sections, shown compact and non-editable, with a click on any
 * row leaving skim and scrolling that section into view.
 *
 * Rows are real buttons, so the lens is fully keyboard-operable.
 *
 * Precedent: research/outline-and-overview-views.md — Scrivener's Outliner/Corkboard
 * and Google Docs' Outline, the collapsed read-only overview form this lens transcribes.
 */
interface SkimViewProps {
  sections: Section[]
  /** The active Format owns the writer-facing labels for section roles. */
  format: Format | null
  /** The project's language, for the role word beside each heading (ADR 0243 §2). */
  language?: string | null
  /** Leave skim and reveal this section in the editable manuscript. */
  onPick: (id: string) => void
}

/**
 * The opening line for the overview: the first sentence, or the first ~14 words,
 * whichever comes first. Whitespace is collapsed so a line stays a line.
 */
function openingLine(body: string): string {
  const text = body.trim().replace(/\s+/g, ' ')
  if (!text) return ''
  const match = text.match(/^.*?[.!?](\s|$)/)
  const sentence = match ? match[0].trim() : text
  const words = sentence.split(' ')
  if (words.length > 14) return `${words.slice(0, 14).join(' ')}…`
  return sentence
}

/** One section's cached opening line, plus the body it was computed from. */
interface OpeningLineCacheEntry {
  body: string
  line: string
}

export function SkimView({ sections, format, language, onPick }: SkimViewProps) {
  // Skim re-renders whenever the live document changes, but `openingLine`'s regex
  // match only needs to redo for a section whose body actually changed. Cache each
  // section's opening line by id, keyed on the body it was computed from.
  const cacheRef = useRef(new Map<string, OpeningLineCacheEntry>())

  const lines = useMemo(() => {
    const cache = cacheRef.current
    const seenIds = new Set<string>()
    const next = new Map<string, string>()
    for (const section of sections) {
      seenIds.add(section.id)
      const cached = cache.get(section.id)
      const line = cached && cached.body === section.body ? cached.line : openingLine(section.body)
      cache.set(section.id, { body: section.body, line })
      next.set(section.id, line)
    }
    // Drop cache entries for sections that no longer exist, so it doesn't grow
    // unbounded as sections are added/removed over a long session.
    for (const id of cache.keys()) {
      if (!seenIds.has(id)) cache.delete(id)
    }
    return next
  }, [sections])

  if (sections.length === 0) {
    return <p className="ed-skim-none">Nothing to skim yet — this page has no sections.</p>
  }

  return (
    <div className="ed-skim">
      {sections.map((section) => {
        const words = countWords(section.body)
        const line = lines.get(section.id) ?? ''
        const label = section.title || 'Untitled section'
        const role = section.role ? roleLabel(section.role, format, language) : null
        return (
          <button
            key={section.id}
            type="button"
            className="ed-skim-row"
            aria-label={`Open ${label}`}
            onClick={() => onPick(section.id)}
          >
            {/* The scene-marker heading, reusing the manuscript's marker look so the
                overview reads in the same voice as the page. */}
            <span className="ed-skim-head">
              {role ? (
                <span className="ed-section-marker" lang={passageLang(role)}>
                  {role}
                </span>
              ) : null}
              <span className="w-view-title ed-skim-title" {...autoDir(label)}>
                {label}
              </span>
            </span>
            <span className="w-sub ed-skim-sub">
              {words > 0 ? (
                <span className="w-prose ed-skim-line" {...autoDir(line)}>
                  {line}
                </span>
              ) : (
                <span className="w-empty ed-skim-empty">empty</span>
              )}
              {words > 0 ? (
                <span className="w-meta ed-skim-count">
                  {words} {words === 1 ? 'word' : 'words'}
                </span>
              ) : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}
