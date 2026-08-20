import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { type Project } from '@katib/core'
import { Bidi } from '@katib/ui'
import { floatingMenuStyle, isWithinFloatingMenu, useFloatingMenuStyle } from '@/shared/floatingMenu'

interface MoveToMenuProps {
  /** Named in the button's accessible label, so a screen reader hears which row it is. */
  docTitle: string
  /** Which project the document is on now — that row is present but not choosable. */
  currentProjectId: string
  projects: Project[]
  onMove: (projectId: string) => void
}

/**
 * "Move to ▸" on a document row — the one way a document changes shelf this round
 * (drag comes later). A small pull-down of project names, nothing else: no dialog to
 * confirm, because the move announces itself with an Undo (ADR 0003 — no ceremony on
 * a reversible move).
 *
 * It exists ONLY while the writer has more than one project; with a single project
 * there is nowhere to move to, and the row must look exactly as it did before
 * projects existed (the zero-state rule, surface brief 003).
 *
 * Deliberately plain: a button and a list of buttons. The project the document is
 * already on is listed but disabled, so the menu always shows the full set and the
 * writer can see where they are without a badge or a dot (ADR 0004).
 */
export function MoveToMenu({ docTitle, currentProjectId, projects, onMove }: MoveToMenuProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)

  // Click anywhere else and the menu goes away — the ordinary pull-down manners.
  // `pointerdown` (not click) so it closes on the way down, before the click lands.
  // The menu itself now renders through a portal (below), no longer a DOM
  // descendant of `containerRef` — `isWithinFloatingMenu` also recognises a click
  // inside it.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!isWithinFloatingMenu(containerRef.current, event.target as Node, 'doc-move__menu--float')) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || !open) return
    event.preventDefault()
    // Escape hands focus back to the button it came from, so Tab order is not lost.
    setOpen(false)
    buttonRef.current?.focus()
  }

  return (
    // A wrapper that exists only to catch Escape on its way up from the button or the
    // menu and hand focus back. It is not the control; the button inside it is.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="doc-move" ref={containerRef} onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        className="icon-btn doc-move__btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Move ${docTitle} to another project`}
        onClick={() => setOpen((cur) => !cur)}
      >
        Move to
        <span className="doc-move__caret" aria-hidden="true">
          ▸
        </span>
      </button>

      {open && (
        <MoveToMenuDrop anchorEl={buttonRef.current}>
          {projects.map((project) => {
            const isCurrent = project.id === currentProjectId
            return (
              <li key={project.id} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className="ed-menuitem doc-move__item"
                  disabled={isCurrent}
                  onClick={() => {
                    setOpen(false)
                    onMove(project.id)
                  }}
                >
                  <Bidi>{project.title}</Bidi>
                </button>
              </li>
            )
          })}
        </MoveToMenuDrop>
      )}
    </div>
  )
}

/**
 * The menu itself, through a portal onto `document.body`: `.app-shell__view` (the
 * whole page's own scroller) clips a plain absolutely-positioned child exactly the
 * way `.ed-menubar` clips its dropdown — a scroll container clips ANY descendant
 * that overflows its box, and a "Move to" row near the bottom of a long library was
 * exactly that case. Hidden for one frame until placed, so it is never seen at the
 * wrong point (`ContextMenu`'s own pattern).
 */
function MoveToMenuDrop({
  anchorEl,
  children,
}: {
  anchorEl: HTMLButtonElement | null
  children: ReactNode
}) {
  const dropRef = useRef<HTMLUListElement>(null)
  const placed = useFloatingMenuStyle(anchorEl, dropRef)
  return createPortal(
    <ul
      ref={dropRef}
      className="doc-move__menu doc-move__menu--float"
      role="menu"
      style={floatingMenuStyle(placed)}
    >
      {children}
    </ul>,
    document.body,
  )
}
