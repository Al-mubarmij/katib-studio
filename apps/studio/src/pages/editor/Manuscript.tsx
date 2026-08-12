import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { type Section } from '@katib/core'
import { SectionBlock } from './SectionBlock'
import { SkimView } from './SkimView'

/**
 * The manuscript — the whole piece as ONE continuous, centered reading column
 * (ADR 0003): a quiet header (format, title, honest length readout) followed by
 * every section's heading + body, in order, editable inline. The scroll container
 * is exposed via `scrollRef` so the binder can scroll a section into view and the
 * scroll-spy can track which section is on screen.
 *
 * A calm "+ Add section" affordance always sits after the last section (and stands
 * in for the whole list when the page is empty), so the writer can grow the piece
 * without leaving the page.
 */
interface ManuscriptProps {
  scrollRef: RefObject<HTMLDivElement | null>
  title: string
  /**
   * Ref to the manuscript title field, so File ▸ Rename… can drop the cursor into
   * it. The title is edited HERE and only here (the toolbar shows it read-only).
   */
  titleInputRef?: RefObject<HTMLInputElement | null>
  /** Rename the document — the title is the editable first line of the manuscript. */
  onRename: (title: string) => void
  /**
   * The honest length readout. Still accepted so the caller (EditorPage) stays
   * unchanged, but it is NO LONGER printed in the header — the same fact lives once
   * in the bottom status bar. Kept here rather than removed to avoid touching the
   * caller (out of scope for this pass).
   */
  readout: string
  sections: Section[]
  onEditTitle: (id: string, title: string) => void
  onEditBody: (id: string, body: string) => void
  onAddAfter: (id: string) => void
  onAddAtEnd: () => void
  onRemove: (section: Section, index: number) => void
  registerSection: (id: string, el: HTMLElement | null) => void
  /** The lanes that exist — the document's threads (from `documentThreads`). */
  threads: string[]
  /** Set a section's threads (tagging from the manuscript). */
  onSetSectionThreads: (id: string, threads: string[]) => void
  /**
   * The lenses. Owned by the page above, because the View menu, a keyboard shortcut
   * and the header chips all drive the SAME switch — the chips here are one handle on
   * it, not the owner of it.
   */
  focus: boolean
  onFocusChange: (on: boolean) => void
  skim: boolean
  onSkimChange: (on: boolean) => void
  /** Optional bar pinned to the manuscript top (e.g. Find and replace). */
  findBar?: ReactNode
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 6v12M6 12h12" strokeLinecap="round" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

// A viewfinder-corners glyph for Focus — a distinct "frame the current passage"
// mark, clearly different from the Skim eye.
function FocusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// Stacked lanes — a "tracks / lanes" glyph for the Lanes control (the solo-a-lane idea).
function LanesIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 12l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Manuscript({
  scrollRef,
  title,
  titleInputRef,
  onRename,
  sections,
  onEditTitle,
  onEditBody,
  onAddAfter,
  onAddAtEnd,
  onRemove,
  registerSection,
  threads,
  onSetSectionThreads,
  focus,
  onFocusChange,
  skim,
  onSkimChange,
  findBar,
}: ManuscriptProps) {
  // Skim is a read view over this manuscript — a derived overview, not a mode that
  // gates editing (ADR 0003). Focus is the distraction-free write lens (the iA Writer
  // / Ulysses convention): dim every section except the one being edited, CSS-driven
  // off :focus-within, no active-section tracking here. Independent of Skim; while
  // Skim is on (a read lens) Focus simply has no effect (we don't apply its class).
  // Both are now owned one level up — see the props above.

  // Solo a lane: a LOCAL read lens (like Skim/Focus) that dims every section NOT
  // tagged with the chosen thread, so the writer reads just that lane. `null` = All.
  // `activeSolo` re-derives it against the live threads so a thread that no longer
  // exists (its last chip was removed) can never blank the manuscript — it falls
  // back to All. The Lanes control is a small dropdown menu in the header.
  const [solo, setSolo] = useState<string | null>(null)
  const [lanesOpen, setLanesOpen] = useState(false)
  const lanesRef = useRef<HTMLDivElement>(null)
  const activeSolo = solo !== null && threads.includes(solo) ? solo : null

  // Close the Lanes menu on outside click or Escape (the familiar dismissal).
  useEffect(() => {
    if (!lanesOpen) return
    const onDown = (e: MouseEvent) => {
      if (lanesRef.current && !lanesRef.current.contains(e.target as Node)) setLanesOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLanesOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [lanesOpen])

  // When a skim row is picked, we leave skim AND remember which section to reveal.
  // The editable sections only re-mount once skim is off, so the scroll waits for
  // that render (a ref, so clearing it never re-fires the effect and cancels itself).
  const pendingScrollRef = useRef<string | null>(null)
  const pickSection = useCallback(
    (id: string) => {
      pendingScrollRef.current = id
      onSkimChange(false)
    },
    [onSkimChange],
  )

  useEffect(() => {
    if (skim) return
    const id = pendingScrollRef.current
    if (!id) return
    pendingScrollRef.current = null
    const root = scrollRef.current
    // Reuse the section's own DOM marker (data-section-id, set by SectionBlock) to
    // scroll it into view — the same mechanism the binder uses, no new plumbing.
    const raf = requestAnimationFrame(() => {
      root
        ?.querySelector<HTMLElement>(`[data-section-id="${CSS.escape(id)}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [skim, scrollRef])

  return (
    <main className="ed-manuscript">
      {findBar}
      <div className="ed-ms-scroll" ref={scrollRef}>
        {/* `is-focus` engages the distraction-free dim. Not applied while Skim is
            on (skim swaps out the sections, so it's a read lens, not a write one). */}
        <div className={focus && !skim ? 'ed-column is-focus' : 'ed-column'}>
          <header className="ed-ms-head">
            {/* The stage carries the writing and nothing else (ADR 0013): the format
                is a fact about the document, and it lives once — in the status bar.
                Only the lens chips stay here, because they are mirrors of a switch
                the writer flips while writing. */}
            <div className="ed-ms-kicker">
              {/* The lens toggles, pinned to the trailing edge. Focus dims every
                  section except the one being edited (distraction-free); Skim
                  collapses the piece to its shape. Both read as pressed while on.
                  Skim stays live in skim so the writer can always return. */}
              <div className="ed-ms-lenses">
                {/* Lanes: pick a thread to solo (read just that lane); "All" restores
                    everything. Absent until at least one thread exists to solo. */}
                {threads.length > 0 && (
                  <div className="ed-lanes" ref={lanesRef}>
                    <button
                      type="button"
                      className="ed-skim-toggle ed-lanes-toggle"
                      aria-haspopup="menu"
                      aria-expanded={lanesOpen}
                      aria-pressed={activeSolo !== null}
                      onClick={() => setLanesOpen((on) => !on)}
                    >
                      <LanesIcon />
                      <span>{activeSolo ?? 'Lanes'}</span>
                    </button>
                    {lanesOpen && (
                      <div className="ed-lanes-menu" role="menu" aria-label="Lanes">
                        <button
                          type="button"
                          role="menuitemradio"
                          aria-checked={activeSolo === null}
                          className="ed-lanes-item"
                          onClick={() => {
                            setSolo(null)
                            setLanesOpen(false)
                          }}
                        >
                          <span className="ed-lanes-check" aria-hidden="true">
                            {activeSolo === null ? <CheckIcon /> : null}
                          </span>
                          <span className="ed-lanes-label">All</span>
                        </button>
                        {threads.map((thread) => (
                          <button
                            key={thread}
                            type="button"
                            role="menuitemradio"
                            aria-checked={activeSolo === thread}
                            className="ed-lanes-item"
                            onClick={() => {
                              setSolo(thread)
                              setLanesOpen(false)
                            }}
                          >
                            <span className="ed-lanes-check" aria-hidden="true">
                              {activeSolo === thread ? <CheckIcon /> : null}
                            </span>
                            <span className="ed-lanes-label" dir="auto">
                              {thread}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  className="ed-skim-toggle ed-focus-toggle"
                  aria-pressed={focus}
                  onClick={() => onFocusChange(!focus)}
                >
                  <FocusIcon />
                  <span>Focus</span>
                </button>
                <button
                  type="button"
                  className="ed-skim-toggle"
                  aria-pressed={skim}
                  onClick={() => onSkimChange(!skim)}
                >
                  <EyeIcon />
                  <span>Skim</span>
                </button>
              </div>
            </div>
            {/* The editable title masthead is part of the writing surface, so it is
                hidden in the read-only skim lens. `dir="auto"` gives real bidi. */}
            {!skim && (
              <input
                ref={titleInputRef}
                className="ed-ms-title"
                aria-label="Document title"
                value={title}
                dir="auto"
                placeholder="Untitled"
                onChange={(e) => onRename(e.target.value)}
              />
            )}
          </header>

          {skim ? (
            <SkimView sections={sections} onPick={pickSection} />
          ) : (
            <>
              {sections.length === 0 ? (
                <p className="ed-empty">This page has no sections yet. Add one to start writing.</p>
              ) : (
                sections.map((section, i) => (
                  <SectionBlock
                    key={section.id}
                    section={section}
                    index={i}
                    onEditTitle={onEditTitle}
                    onEditBody={onEditBody}
                    onAddAfter={onAddAfter}
                    onRemove={onRemove}
                    register={registerSection}
                    onSetThreads={onSetSectionThreads}
                    threadSuggestions={threads}
                    offLane={activeSolo !== null && !(section.threads ?? []).includes(activeSolo)}
                  />
                ))
              )}

              <button type="button" className="ed-add-section" onClick={onAddAtEnd}>
                <span className="ed-add-section-icon" aria-hidden="true">
                  <PlusIcon />
                </span>
                Add section
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
