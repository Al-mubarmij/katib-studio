import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@katib/ui'
import { floatingMenuStyle, isWithinFloatingMenu, useFloatingMenuStyle } from '@/shared/floatingMenu'

/**
 * The top of the manuscript: the lens chips (Lanes · Focus · Skim · Reels) and, under
 * them, then the document editor's own title line.
 *
 * It is presentational: every switch it shows is owned above it (the View menu, a
 * keyboard shortcut and these chips all drive the same state), and `solo` — which lane
 * is being read on its own — is handed down and back the same way, because each canvas
 * has to DO something different with the answer.
 */
interface ManuscriptMastheadProps {
  /** The lanes that exist in this document. No lanes, no Lanes chip. */
  threads: string[]
  /** The lane being read on its own, or `null` for all of them. */
  solo: string | null
  onSoloChange: (thread: string | null) => void
  focus: boolean
  onFocusChange: (on: boolean) => void
  skim: boolean
  onSkimChange: (on: boolean) => void
  reels: boolean
  onReelsChange: (on: boolean) => void
  /**
   * The Coverage lens — which parts of the piece rest on a source. Like Skim and Reels
   * it REPLACES the page, so only one of the three can be up; that rule lives with the
   * state, one level up, not here.
   */
  coverage: boolean
  onCoverageChange: (on: boolean) => void
  /**
   * The teleprompter — the script as the presenter will read it (ADR 0036). The fourth
   * member of the same exclusive family; the rule lives with the state, one level up.
   */
  prompter: boolean
  onPrompterChange: (on: boolean) => void
  /**
   * The Centre's materials pane (ADR 0040) — not a read LENS like the five above (it
   * does not replace the page; it sits beside it), but the same icon-plus-label chip
   * grammar and the same one-switch-three-handles idea: the chip, `View ▸ Materials
   * beside the script` and the per-material rows all drive one piece of state.
   */
  materialsBeside: boolean
  onMaterialsBesideChange: () => void
  /**
   * An optional title line. The document editor keeps its title inside the document.
   */
  children?: ReactNode
  /**
   * Drop the head rule and its spacing. The document editor draws its own rule under the
   * document's first line, and two hairlines a few pixels apart look like a mistake.
   */
  bare?: boolean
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

// A film-clip glyph for Reels — a strip with sprockets, clearly a different idea from
// the Skim eye and the Focus viewfinder.
function ClipIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M8 5v14M16 5v14" strokeLinecap="round" />
    </svg>
  )
}

// A chain link for Coverage — the plain picture of "this rests on a source", and
// clearly a different idea from the Skim eye, the Focus viewfinder and the Reels strip.
function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        d="M10 13a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.5 1.5M14 11a4 4 0 0 0-5.66 0l-3 3A4 4 0 0 0 11 19.66l1.5-1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// A screen on a stand — the plain picture of a prompter, and clearly a different idea
// from the Skim eye, the Focus viewfinder, the Shorts strip and the Coverage link.
function PrompterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M12 16v4M8 20h8" strokeLinecap="round" />
    </svg>
  )
}

// An open-book glyph for the Materials chip — the plain picture of "research to read",
// clearly a different idea from the Skim eye, the Focus viewfinder, the Shorts strip,
// the Coverage link and the Prompter screen.
function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        d="M12 6c-1.5-1.3-3.5-2-6-2v14c2.5 0 4.5.7 6 2 1.5-1.3 3.5-2 6-2V4c-2.5 0-4.5.7-6 2Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 6v14" strokeLinecap="round" />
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

/**
 * The Keywords menu itself, through a portal onto `document.body`: `.ed-ms-scroll`
 * (the manuscript's own scroller) clips a plain absolutely-positioned child exactly
 * the way `.ed-menubar` did for `MenuBar`'s dropdown, and for the identical reason —
 * see `useFloatingMenuStyle` (`shared/floatingMenu.ts`) for the shared fix. Hidden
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
  const placed = useFloatingMenuStyle(anchorEl, dropRef)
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

export function ManuscriptMasthead({
  threads,
  solo,
  onSoloChange,
  focus,
  onFocusChange,
  skim,
  onSkimChange,
  reels,
  onReelsChange,
  coverage,
  onCoverageChange,
  prompter,
  onPrompterChange,
  materialsBeside,
  onMaterialsBesideChange,
  children,
  bare,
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

  return (
    <header className={cn('ed-ms-head', bare && 'is-bare')}>
      {/* The stage carries the writing and nothing else (ADR 0013): the format is a
          fact about the document, and it lives once — in the status bar. Only the lens
          chips stay here, because they are mirrors of a switch the writer flips while
          writing. */}
      <div className="ed-ms-kicker">
        <div className="ed-ms-lenses">
          {/* Lanes: pick a thread to solo (read just that lane); "All" restores
              everything. Absent until at least one thread exists to solo. */}
          {threads.length > 0 && (
            <div className="ed-lanes" ref={lanesRef}>
              <button
                ref={lanesToggleRef}
                type="button"
                className="ed-skim-toggle ed-lanes-toggle"
                aria-haspopup="menu"
                aria-expanded={lanesOpen}
                aria-pressed={solo !== null}
                onClick={() => setLanesOpen((on) => !on)}
              >
                <LanesIcon />
                <span>{solo ?? 'Keywords'}</span>
              </button>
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
                      <span className="ed-lanes-label" dir="auto">
                        {thread}
                      </span>
                    </button>
                  ))}
                </LanesMenuDrop>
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
          {/* Shorts: read only what is marked, in order (surface brief 002). Same
              chip, same mirror-of-a-switch job as Focus and Skim. The word is "Shorts"
              and the prop stays `reels` (ADR 0030, label-only). */}
          <button
            type="button"
            className="ed-skim-toggle"
            aria-pressed={reels}
            onClick={() => onReelsChange(!reels)}
          >
            <ClipIcon />
            <span>Shorts</span>
          </button>
          {/* Coverage: which parts rest on a source, and which don't. Same chip, same
              mirror-of-a-switch job as the three before it. */}
          <button
            type="button"
            className="ed-skim-toggle"
            aria-pressed={coverage}
            onClick={() => onCoverageChange(!coverage)}
          >
            <LinkIcon />
            <span>Coverage</span>
          </button>
          {/* Teleprompter: the script as the presenter reads it, at prompter type and
              playing at the labelled speaking clock (ADR 0036 §1). Same chip, same
              mirror-of-a-switch job as the four before it. */}
          <button
            type="button"
            className="ed-skim-toggle"
            aria-pressed={prompter}
            onClick={() => onPrompterChange(!prompter)}
          >
            <PrompterIcon />
            <span>Teleprompter</span>
          </button>
          {/* Materials: the one obvious way in to the Centre's companion pane (ADR 0040
              §4) — the same chip grammar as the five lenses before it, placed last
              because it is not a read lens (it does not replace the page). */}
          <button
            type="button"
            className="ed-skim-toggle"
            aria-pressed={materialsBeside}
            onClick={onMaterialsBesideChange}
          >
            <BookIcon />
            <span>Materials</span>
          </button>
        </div>
      </div>
      {children}
    </header>
  )
}
