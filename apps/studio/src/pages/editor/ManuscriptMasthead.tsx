import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn, autoDir } from '@katib/ui'
import { CheckIcon, LanesIcon } from '@/shared/icons'
import { BELOW_END, floatingMenuStyle, isWithinFloatingMenu, useFloating } from '@/shared/floatingMenu'

/**
 * The top of the manuscript: the Keywords picker, when the document has any, and
 * under it the document editor's own title line.
 *
 * The five read lenses and Materials moved OUT to the status bar's own toggle
 * cluster in F5 — measured at 566px into a 303px gap at 1280px width, C-055 —
 * joining Shelf and Findings as icon-only controls with a tooltip carrying the name,
 * on the same citation ADR 0033 already used for that cluster: no surveyed tool
 * (Scrivener, Docs, Obsidian, Word) aligns a view switcher to a text column's
 * margins, and Word puts its OWN Focus toggle in the status bar. Keywords stays,
 * because soloing a lane is a content-driven filter over the CURRENT page, not a
 * view switch, and it only has anything to show once the document carries one.
 *
 * Precedent: `research/keyword-filtering-presentation.md` (register row 56, ADR 0079
 * addendum). Reading one keyword is highlight-and-dim IN PLACE — the sections about
 * it stay full, the rest recede to 20% opacity (the long-shipped solo-lane
 * decoration; Miro's dimmed board search and iA Writer's Focus fade are the family's
 * precedents, where "highlighted" means "left at full strength") — and, while the
 * filter is on, its reach is a STATED COUNT beside the control: Excel AutoFilter's
 * "6 of 9 records found", the clearest indicator precedent the research pass found,
 * in the studio's own shown-of-total wording (`OutlineView`, `CraftTab`).
 */
interface ManuscriptMastheadProps {
  /** The lanes that exist in this document. No lanes, no Keywords picker at all. */
  threads: string[]
  /** The lane being read on its own, or `null` for all of them. */
  solo: string | null
  /**
   * The live filter's reach — how many sections carry the solo'd keyword, of how many
   * there are (row 56). Shown only while a keyword is solo'd; the canvas computes it
   * with `soloSectionCounts` from the same section data that drives the dim.
   */
  counts?: { matching: number; total: number }
  onSoloChange: (thread: string | null) => void
  /**
   * An optional title line. The document editor keeps its title inside the document.
   */
  children?: ReactNode
  /**
   * Drop the head rule and its spacing. The document editor draws its own rule under the
   * document's first line, and two hairlines a few pixels apart look like a mistake.
   */
  bare?: boolean
  /** The way the document's own lines run: over the writing, the line starts where they start. */
  dir?: 'ltr' | 'rtl'
}

/**
 * The Keywords menu itself, through a portal onto `document.body`: `.ed-ms-scroll`
 * (the manuscript's own scroller) clips a plain absolutely-positioned child exactly
 * the way `.ed-menubar` did for `MenuBar`'s dropdown, and for the identical reason —
 * see `useFloating` (`shared/floatingMenu.ts`) for the shared fix. Hidden
 * for one frame until placed, so it is never seen at the wrong point (`ContextMenu`'s
 * own pattern).
 */
function LanesMenuDrop({
  anchorEl,
  children,
}: {
  anchorEl: HTMLButtonElement | null
  children: ReactNode
}) {
  const dropRef = useRef<HTMLDivElement>(null)
  const placed = useFloating(anchorEl, dropRef, BELOW_END)
  return createPortal(
    <div
      ref={dropRef}
      className="ed-lanes-menu ed-lanes-menu--float"
      role="menu"
      aria-label="Keywords"
      style={floatingMenuStyle(placed)}
    >
      {children}
    </div>,
    document.body,
  )
}

/**
 * The filter's arithmetic, beside the surface that states it: sections carrying the
 * solo'd keyword, over all sections — the exact set the solo-lane dim leaves at full
 * opacity, so the number and the paint can never disagree. Null with nothing solo'd:
 * an unfiltered page has no gap to state.
 */
export function soloSectionCounts(
  sections: readonly { threads?: readonly string[] }[],
  solo: string | null,
): { matching: number; total: number } | null {
  if (solo === null) return null
  return {
    matching: sections.filter((section) => (section.threads ?? []).includes(solo)).length,
    total: sections.length,
  }
}

export function ManuscriptMasthead({
  threads,
  solo,
  counts,
  onSoloChange,
  children,
  bare,
  dir,
}: ManuscriptMastheadProps) {
  const [lanesOpen, setLanesOpen] = useState(false)
  const lanesRef = useRef<HTMLDivElement>(null)
  const lanesToggleRef = useRef<HTMLButtonElement>(null)

  // Close the Lanes menu on outside click or Escape (the familiar dismissal). The
  // menu itself now renders through a portal (below), no longer a DOM descendant of
  // `lanesRef` — `isWithinFloatingMenu` also recognises a click inside it.
  useEffect(() => {
    if (!lanesOpen) return
    const onDown = (e: MouseEvent) => {
      if (!isWithinFloatingMenu(lanesRef.current, e.target as Node, 'ed-lanes-menu--float')) {
        setLanesOpen(false)
      }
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

  // The stage carries the writing and nothing else (ADR 0013): the format is a fact about
  // the document and lives once, in the status bar; the five read lenses and Materials
  // moved there too in F5 (C-055). Keywords is the one thing left, and it has nothing to
  // show until the document carries a keyword — so with nothing to hold, the masthead
  // does not draw. It has a rule and a margin of its own (`.ed-ms-head`), which an empty
  // header turned into a stray gap while writing and a full ruled band under a read lens.
  if (threads.length === 0 && children === undefined) return null

  return (
    <header className={cn('ed-ms-head', bare && 'is-bare')} dir={dir}>
      {threads.length > 0 && (
        <div className="ed-ms-kicker">
          {/* In normal flow at the kicker's LEADING edge. It used to sit in a wrapper
              carrying `margin-inline-start: auto`, written when this row held the two
              lens toggles and belonged at the trailing edge; with one control left, that
              rule aligned it to nothing — measured 42px inside the text column's leading
              edge and flush with its trailing one (C-055's own measurement). */}
          <div className="ed-lanes" ref={lanesRef}>
            <button
              ref={lanesToggleRef}
              type="button"
              className="ed-lanes-toggle"
              aria-haspopup="menu"
              aria-expanded={lanesOpen}
              aria-pressed={solo !== null}
              onClick={() => setLanesOpen((on) => !on)}
            >
              <LanesIcon />
              <span {...autoDir(solo ?? 'Keywords')}>{solo ?? 'Keywords'}</span>
            </button>
            {/* The stated count (row 56): while a keyword is solo'd, the filter's reach
                is a fact beside the control — Excel's "6 of 9 records found", in the
                studio's own shown-of-total wording — never something to infer from the
                dimmed page alone. */}
            {solo !== null && counts ? (
              <span className="w-meta ed-lanes-count" dir="ltr">
                {counts.matching} of {counts.total} sections
              </span>
            ) : null}
            {lanesOpen && (
              <LanesMenuDrop anchorEl={lanesToggleRef.current}>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={solo === null}
                  className="ed-menuitem ed-lanes-item"
                  onClick={() => {
                    onSoloChange(null)
                    setLanesOpen(false)
                  }}
                >
                  <span className="ed-lanes-check" aria-hidden="true">
                    {solo === null ? <CheckIcon /> : null}
                  </span>
                  <span className="ed-lanes-label">All</span>
                </button>
                {threads.map((thread) => (
                  <button
                    key={thread}
                    type="button"
                    role="menuitemradio"
                    aria-checked={solo === thread}
                    className="ed-menuitem ed-lanes-item"
                    onClick={() => {
                      onSoloChange(thread)
                      setLanesOpen(false)
                    }}
                  >
                    <span className="ed-lanes-check" aria-hidden="true">
                      {solo === thread ? <CheckIcon /> : null}
                    </span>
                    <span className="ed-lanes-label" {...autoDir(thread)}>
                      {thread}
                    </span>
                  </button>
                ))}
              </LanesMenuDrop>
            )}
          </div>
        </div>
      )}
      {children}
    </header>
  )
}
