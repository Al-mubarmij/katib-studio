/**
 * THE STANDARD FORMATTING TOOLBAR (F5; C-053).
 *
 * A persistent bar above the manuscript — Scrivener's Format Bar position — the
 * studio's one surface for formatting since the floating selection bar was removed
 * (ADR 0055). It always ran through the SAME state and the SAME registry commands the
 * bar used rather than a wiring seam of its own (ADR 0013), which is what let ADR 0055
 * remove that second surface with nothing to rewire underneath it. Order is
 * **B I U │ Highlight▾ Colour▾ │ Link · Comment**, with both dividers — the first one
 * comes from the marks row itself, which knows where its plain toggles end and its two
 * split buttons begin.
 *
 * That order is GOOGLE DOCS' arrangement, adopted as this studio's choice — it is not an
 * industry common core, and saying it was is the claim F5's own research pass refuted.
 * The corpus entry (`docs/studio/research/toolbars-and-formatting-controls.md`) found no
 * shared order at all: Word's Home tab runs the colours the other way round and keeps
 * Link and Comment on entirely different tabs, Pages has no formatting toolbar, and
 * Notion, Craft and Medium have no persistent one to order. What IS citable about
 * grouping is Microsoft's Win32 UX guide — group by relation, most-frequent group first,
 * dividers only between weakly-coupled groups — which is what the two dividers follow.
 *
 * "Link" is this studio's own equivalent of a word processor's hyperlink button —
 * `edit.linkSourcePassage` (ADR 0020), which points a manuscript passage at the
 * source it came from. It shares the chain-link glyph Coverage already draws for
 * the same idea, because they ARE the same idea.
 *
 * ── TWO GATES, BECAUSE THERE ARE TWO CONDITIONS ────────────────────────────────
 *
 * A greyed button here has to grey on the rule of the command it FIRES, and F5's review
 * found it greying on one rule for two different commands. A mark is not anchored — each
 * section keeps its own spans over its own string — so `toggleMark` marks a selection
 * that crosses a section break perfectly well. A comment and a passage link are both
 * single-Section by their own models (ADR 0019/0020), and `openPassageTarget` simply
 * returns on a cross-section selection. So the marks take the wider gate and Link and
 * Comment take the registry's own `canAddComment` one, and each arrives with the sentence
 * for the condition it failed (`ControlAvailability`, ADR 0047's pair).
 *
 * The one place this surface does NOT quote the Edit menu word for word: greyed Link
 * says which manuscript words to select, where the menu row's sentence (ADR 0047, C-073)
 * answers a writer who was selecting outside a source's own text (originally its
 * "Direct quotation" field, cut since by A4/ADR 0077). The menu's question is not the
 * one being asked in front of the manuscript.
 *
 * ── KEYBOARD (WAI-ARIA APG, Toolbar) ───────────────────────────────────────────
 *
 * One tab stop for the whole bar, arrow keys between the controls inside it, Home and End
 * to the ends. Greyed buttons stay in that order and stay focusable, which is the same
 * rule ADR 0047 gave the menus and the reason they are `aria-disabled` rather than
 * `disabled`: a control a writer cannot reach cannot tell them why it is greyed.
 */
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { type TextMarkKind } from '@katib/core'
import { ADD_COMMENT_SHORTCUT, type ControlAvailability } from '@/shared/commandFacts'
import { CommentIcon, LinkIcon } from '@/shared/icons'
import { formatShortcut, tooltipWith } from '@/shared/shortcutLabel'
import { FormatMarkControls } from './FormatMarkControls'
import { type SwatchMemory } from './swatches'

export interface FormattingToolbarProps {
  activeMarks: readonly { kind: TextMarkKind; value?: string }[]
  onToggleMark: (kind: TextMarkKind, value?: string) => void
  onLinkSourcePassage?: () => void
  onAddComment?: () => void
  /** The seven marks: any real selection will do, section break or not. */
  marks: ControlAvailability
  /** Link and Comment: a selection inside ONE section — the registry's own condition. */
  anchored: ControlAvailability
  /** Identity of the current selection, so an open swatch list cannot outlive it. */
  selectionToken?: string
  /** The shared last-used-swatch memory, owned by the page (see `swatches.ts`). */
  lastSwatch?: SwatchMemory
  onSwatchPicked?: (kind: TextMarkKind, id: string) => void
  /** Passed straight through to `FormatMarkControls` — see its own doc (ADR 0091). */
  emphasisAllowed?: boolean
}

/**
 * The bar's own controls, in on-screen order. A button inside an open swatch list is a
 * MENU item, not a toolbar item: the menu owns its own keys, and pulling its rows into
 * the arrow order would put the toolbar and the menu in charge of the same keypress.
 */
function toolbarItems(root: HTMLElement | null): HTMLButtonElement[] {
  if (!root) return []
  return [...root.querySelectorAll<HTMLButtonElement>('button')].filter(
    (button) => button.closest('[role="menu"]') === null,
  )
}

export function FormattingToolbar({
  activeMarks,
  onToggleMark,
  onLinkSourcePassage,
  onAddComment,
  marks,
  anchored,
  selectionToken,
  lastSwatch,
  onSwatchPicked,
  emphasisAllowed,
}: FormattingToolbarProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [tabStop, setTabStop] = useState(0)

  // The roving tab stop, written onto the DOM rather than passed down as a prop: the
  // buttons come from two components and the set changes as Link, Comment and the swatch
  // lists come and go, so threading an index through would mean every child counting its
  // own neighbours. Deliberately no dependency array — the answer depends on what was
  // just rendered, and there are at most nine nodes to walk.
  useEffect(() => {
    const items = toolbarItems(rootRef.current)
    if (items.length === 0) return
    const stop = Math.min(tabStop, items.length - 1)
    items.forEach((button, index) => {
      button.tabIndex = index === stop ? 0 : -1
    })
  })

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const target = event.target
    if (target instanceof Element && target.closest('[role="menu"]')) return
    const items = toolbarItems(rootRef.current)
    if (items.length === 0) return
    // The toolbar mirrors with the UI language, not with the content's direction (Word's
    // and Docs' RTL behaviour), so the question is the document's own direction — the
    // same one `shared/floatingMenu.ts` and `MenuBar` ask.
    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
    const current = items.indexOf(document.activeElement as HTMLButtonElement)
    let next: number
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = (current + 1) % items.length
    else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft'))
      next = (current - 1 + items.length) % items.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = items.length - 1
    else return
    event.preventDefault()
    setTabStop(next)
    items[next]?.focus()
  }

  return (
    <div
      className="pc-toolbar"
      role="toolbar"
      aria-label="Formatting"
      ref={rootRef}
      onKeyDown={onKeyDown}
    >
      <FormatMarkControls
        activeMarks={activeMarks}
        onToggleMark={onToggleMark}
        availability={marks}
        selectionToken={selectionToken}
        lastSwatch={lastSwatch}
        onSwatchPicked={onSwatchPicked}
        emphasisAllowed={emphasisAllowed}
      />
      <span className="pc-toolbar-sep" aria-hidden="true" />
      {onLinkSourcePassage && (
        <button
          type="button"
          className="pc-toolbar-btn"
          aria-label="Link source passage"
          title={anchored.enabled ? 'Link source passage' : anchored.whyDisabled}
          aria-disabled={!anchored.enabled || undefined}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (anchored.enabled) onLinkSourcePassage()
          }}
        >
          <LinkIcon />
        </button>
      )}
      {onAddComment && (
        <button
          type="button"
          className="pc-toolbar-btn"
          aria-label="Add comment"
          title={
            anchored.enabled
              ? tooltipWith('Add comment', formatShortcut(ADD_COMMENT_SHORTCUT))
              : anchored.whyDisabled
          }
          aria-keyshortcuts={formatShortcut(ADD_COMMENT_SHORTCUT)}
          aria-disabled={!anchored.enabled || undefined}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (anchored.enabled) onAddComment()
          }}
        >
          <CommentIcon />
        </button>
      )}
    </div>
  )
}
