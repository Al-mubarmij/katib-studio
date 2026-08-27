/**
 * THE STANDARD FORMATTING TOOLBAR (F5; C-053).
 *
 * A persistent bar above the manuscript — Scrivener's Format Bar position — the
 * studio's one surface for formatting since the floating selection bar was removed
 * (ADR 0055). It always ran through the SAME state and the SAME registry commands the
 * bar used rather than a wiring seam of its own (ADR 0013), which is what let ADR 0055
 * remove that second surface with nothing to rewire underneath it. Order is
 * **B I U │ Highlight▾ Colour▾ │ Link · Comment │ the five action icons**, dividers
 * between weakly-coupled groups — the first one comes from the marks row itself, which
 * knows where its plain toggles end and its two split buttons begin.
 *
 * Precedent: Google Docs' single persistent toolbar for the visible set
 * (research/toolbars-and-formatting-controls.md, first and seventh passes); the five
 * action glyphs transcribed from Lucide and Fluent UI CommandBar's dynamic overflow +
 * PatternFly's Toolbar/Overflow-menu for the narrow-width kebab, both in
 * research/icon-systems.md (G12 section, 2026-08-27).
 *
 * ── THE FIVE ACTIONS ARE ICON BUTTONS; THE KEBAB IS THE COLLAPSE (ADR 0136 addendum) ─
 *
 * ADR 0136 first shipped the five low-frequency selection actions as text rows behind
 * an always-present "More actions" kebab. The owner's live correction (register row
 * 30, 2026-08-27) ruled the literal form: "it actually needs to be icons just like
 * the other tools not this long labels... [the three-dotted menu] is just for the
 * library or when it collapses due to viewport." So the five rows render as ICON
 * buttons on the bar itself — real Lucide glyphs for four, `captions` as the named
 * honest reach for on-screen text (see `shared/icons.tsx`) — and the kebab renders
 * ONLY when a width measurement says the bar's own items do not fit (Fluent UI
 * CommandBar's "dynamic overflow"; PatternFly's Toolbar/Overflow pattern). Its menu
 * is `ContextMenu` — the same component the right-click and the stacked-marks chooser
 * already open (ADR 0046: one pattern, one implementation) — anchored under the
 * button, holding exactly the items that were pushed off, still carrying their
 * glyphs, labels and greyed-with-reason states.
 *
 * The rows themselves are resolved by the SHELL from the one command registry
 * (`app/contextMenus.ts`, `TOOLBAR_OVERFLOW_ROWS` — now the bar's own trailing action
 * list rather than an always-menu), so labels and greyed states cannot drift from the
 * menu bar or the right-click. This component only receives the built rows.
 *
 * ── HOW THE COLLAPSE DECIDES (the studio's first responsive item-collapse) ─────────
 *
 * Priority order = declaration order: the trailing action is the first to tuck away,
 * matching "the actions you reach for least are the first to go" (§G12). After every
 * render a layout effect asks one plain question — does the bar's content overflow
 * its box (`scrollWidth > clientWidth`)? If yes, one more trailing action collapses
 * and the question is asked again: a converging loop, at most one pass per action,
 * synchronous before paint. The other direction is the `ResizeObserver`'s job: any
 * width change resets the count to zero and lets the same effect re-collapse to the
 * new width's truth. jsdom has neither layout nor `ResizeObserver` (HANDOFF
 * constraint 7, blindness 6), so there the count stays 0 and every button renders —
 * the geometry claim is proven in the real-browser suite (`e2e/toolbar.spec.ts`),
 * never here.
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
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { type TextMarkKind } from '@katib/core'
import { ADD_COMMENT_SHORTCUT, type ControlAvailability } from '@/shared/commandFacts'
import {
  CaptionsIcon,
  ClapperboardIcon,
  CommentIcon,
  LinkIcon,
  LockIcon,
  MoreIcon,
  QuoteIcon,
  VolumeIcon,
} from '@/shared/icons'
import { formatShortcut, tooltipWith } from '@/shared/shortcutLabel'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu, type BuiltContextMenu } from '../ContextMenu'
import { type MenuBarItem } from '../MenuBar'
import { FormatMarkControls } from './FormatMarkControls'
import { type SwatchMemory } from './swatches'

/**
 * Which glyph each action row wears — every entry transcribed from Lucide, never
 * composed (`shared/icons.tsx`, the G12 block; research/icon-systems.md). A row whose
 * id has no entry here has no checked glyph, so it stays a MENU row inside the kebab
 * rather than shipping an invented icon — "if it is not transcribed from a checked
 * precedent, it does not ship" (ADR 0046 addendum). Today all five rows have one.
 */
const ACTION_ICONS: Record<string, ComponentType<{ className?: string; size?: number }>> = {
  'edit.addOnScreenText': CaptionsIcon,
  'edit.addQuoteCard': QuoteIcon,
  'edit.addShotRow': ClapperboardIcon,
  'edit.addDoNotTranslate': LockIcon,
  'edit.addPronunciation': VolumeIcon,
}

/**
 * Strip the separators a slice boundary orphans: never leading, never trailing, never
 * doubled — the same rules `contextMenus.ts`'s own `buildRows` applies when it builds
 * a whole menu, applied here because splitting a built list can strand one at an edge.
 */
function withoutOrphanSeparators(items: readonly MenuBarItem[]): MenuBarItem[] {
  const out: MenuBarItem[] = []
  for (const item of items) {
    if (item.kind === 'separator' && (out.length === 0 || out[out.length - 1]?.kind === 'separator'))
      continue
    out.push(item)
  }
  while (out.length > 0 && out[out.length - 1]?.kind === 'separator') out.pop()
  return out
}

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
  /**
   * The five selection-action rows (ADR 0136 + its addendum), resolved live by the
   * shell so a greyed row carries the registry's own reason. They render as the bar's
   * own trailing ICON buttons; only when the bar cannot fit them does the trailing
   * subset collapse into the "More actions" kebab (the responsive overflow — see the
   * head comment). Absent — a bare mount with no shell — neither the buttons nor the
   * kebab render, the same rule Link and Comment follow.
   */
  overflowMenu?: () => BuiltContextMenu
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
  overflowMenu,
}: FormattingToolbarProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [tabStop, setTabStop] = useState(0)

  // The kebab's menu (ADR 0136 addendum): where it is open, or null. The button's own
  // rect decides the point, so `ContextMenu` — a pointer-anchored component — opens
  // under the button the way a menu-bar drop opens under its title.
  const [overflowAt, setOverflowAt] = useState<{ x: number; y: number } | null>(null)
  const overflowButtonRef = useRef<HTMLButtonElement>(null)
  // `ContextMenu` closes itself on any outside MOUSEDOWN — including the one starting
  // a click on this very button — so without this latch the click that follows would
  // reopen the menu the writer just closed.
  const suppressReopenRef = useRef(false)
  const closeOverflow = useCallback(() => setOverflowAt(null), [])

  // ── The responsive collapse (head comment; §G12) ────────────────────────────────
  // How many trailing glyph-wearing actions are tucked into the kebab right now.
  const [hiddenCount, setHiddenCount] = useState(0)
  // The observer's way of forcing a fresh look even when the count is already 0 —
  // a bare reset would bail out of rendering and the layout effect would never re-ask.
  const [, remeasure] = useReducer((n: number) => n + 1, 0)

  // Resolved fresh on every render — the buttons' labels and greyed states must stay
  // as live as the menu rows always were (the right-click menu's own refresh rule).
  const built = overflowMenu ? overflowMenu() : null
  const rows = built?.items ?? []
  const glyphActionCount = rows.filter((i) => i.kind === 'action' && ACTION_ICONS[i.id]).length
  const visibleTarget = Math.max(0, glyphActionCount - hiddenCount)

  // Split the rows: glyph-wearing actions up to the visible quota render as the bar's
  // own buttons; the rest (the collapsed tail, plus any row with no checked glyph)
  // become the kebab's menu. A separator follows whichever side its predecessor took,
  // and the orphans a cut leaves behind are stripped on both sides.
  const barSlice: MenuBarItem[] = []
  const menuSlice: MenuBarItem[] = []
  {
    let placed = 0
    let side = barSlice
    for (const item of rows) {
      if (item.kind === 'separator') {
        side.push(item)
        continue
      }
      const wearsGlyph = item.kind === 'action' && ACTION_ICONS[item.id] !== undefined
      side = wearsGlyph && placed < visibleTarget ? barSlice : menuSlice
      if (side === barSlice) placed += 1
      side.push(item)
    }
  }
  const barRows = withoutOrphanSeparators(barSlice)
  const menuRows = withoutOrphanSeparators(menuSlice).map((item) => {
    if (item.kind !== 'action') return item
    const Glyph = ACTION_ICONS[item.id]
    // The collapsed row keeps the glyph its button wears — Material's own menu-row
    // form, the one the library card's Download row already uses (ADR 0138).
    return Glyph ? { ...item, icon: <Glyph /> } : item
  })
  const kebabNeeded = menuRows.some((i) => i.kind === 'action')

  // The converging collapse: one more trailing action tucks away per pass while the
  // bar's content overflows its box. Deliberately no dependency array — the question
  // is about what was JUST rendered (the same reasoning as the tab-stop effect
  // below), and a dependency list would miss the observer's remeasure bumps and any
  // content change that widens the bar without resizing it. The count guard below
  // makes the chain converge: at most one pass per action, then it stops asking.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const rootEl = rootRef.current
    if (!rootEl) return
    if (rootEl.scrollWidth > rootEl.clientWidth && hiddenCount < glyphActionCount) {
      setHiddenCount(hiddenCount + 1)
    }
  })

  // Width changes re-open the question from zero — grow and shrink look the same from
  // here: show everything, and the layout effect above collapses back down before
  // paint. Guarded because jsdom has no `ResizeObserver` (and no layout to measure);
  // there the count simply stays 0 and every button renders (HANDOFF constraint 7).
  useEffect(() => {
    const rootEl = rootRef.current
    if (!rootEl || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      setHiddenCount(0)
      remeasure()
    })
    observer.observe(rootEl)
    return () => observer.disconnect()
  }, [])

  // A kebab that vanished mid-open (the bar widened) must not leave a stale menu
  // position armed — the next collapse would reopen a menu nobody asked for.
  useEffect(() => {
    if (!kebabNeeded) setOverflowAt(null)
  }, [kebabNeeded])

  // The roving tab stop, written onto the DOM rather than passed down as a prop: the
  // buttons come from two components and the set changes as Link, Comment and the swatch
  // lists come and go, so threading an index through would mean every child counting its
  // own neighbours. Deliberately no dependency array — the answer depends on what was
  // just rendered, and there are at most a dozen nodes to walk.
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
        <Tooltip label={anchored.enabled ? 'Link source passage' : anchored.whyDisabled}>
          <button
            type="button"
            className="pc-toolbar-btn"
            aria-label="Link source passage"
            aria-disabled={!anchored.enabled || undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (anchored.enabled) onLinkSourcePassage()
            }}
          >
            <LinkIcon />
          </button>
        </Tooltip>
      )}
      {onAddComment && (
        <Tooltip
          label={
            anchored.enabled
              ? tooltipWith('Add comment', formatShortcut(ADD_COMMENT_SHORTCUT))
              : anchored.whyDisabled
          }
        >
          <button
            type="button"
            className="pc-toolbar-btn"
            aria-label="Add comment"
            aria-keyshortcuts={formatShortcut(ADD_COMMENT_SHORTCUT)}
            aria-disabled={!anchored.enabled || undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (anchored.enabled) onAddComment()
            }}
          >
            <CommentIcon />
          </button>
        </Tooltip>
      )}
      {built && barRows.length + menuRows.length > 0 && (
        <span className="pc-toolbar-sep" aria-hidden="true" />
      )}
      {/* The five selection actions as the bar's own ICON buttons (ADR 0136 addendum,
          owner register row 30): each one the registry row itself — its label as the
          accessible name, its greyed-with-reason state, its own run — wearing the
          Lucide-transcribed glyph from ACTION_ICONS. Separator rows draw the same
          divider the bar's other groups use. */}
      {barRows.map((item) => {
        if (item.kind === 'separator')
          return <span key={item.id} className="pc-toolbar-sep" aria-hidden="true" />
        if (item.kind !== 'action') return null
        const Glyph = ACTION_ICONS[item.id]
        if (!Glyph) return null
        return (
          <Tooltip
            key={item.id}
            label={
              item.disabled
                ? (item.disabledReason ?? item.label)
                : item.shortcut
                  ? tooltipWith(item.label, item.shortcut)
                  : item.label
            }
          >
            <button
              type="button"
              className="pc-toolbar-btn"
              aria-label={item.label}
              aria-keyshortcuts={item.shortcut || undefined}
              aria-disabled={item.disabled || undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (!item.disabled) item.run()
              }}
            >
              <Glyph />
            </button>
          </Tooltip>
        )
      })}
      {kebabNeeded && (
        <Tooltip label="More actions">
          <button
            type="button"
            className="pc-toolbar-btn"
            aria-label="More actions"
            aria-haspopup="menu"
            aria-expanded={overflowAt !== null}
            ref={overflowButtonRef}
            onMouseDown={(event) => {
              // Keep the manuscript selection — the rows act on it — same as every
              // button on this bar; and latch an already-open menu (see the ref).
              event.preventDefault()
              if (overflowAt !== null) suppressReopenRef.current = true
            }}
            onClick={() => {
              if (suppressReopenRef.current) {
                suppressReopenRef.current = false
                return
              }
              const rect = overflowButtonRef.current?.getBoundingClientRect()
              if (!rect) return
              // Start edges aligned to the button, the way a menu-bar drop aligns to
              // its title: the toolbar mirrors with the UI language (the same question
              // `onKeyDown` above asks), so in RTL the anchor is the button's right edge.
              const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
              setOverflowAt({ x: rtl ? rect.right : rect.left, y: rect.bottom + 4 })
            }}
          >
            <MoreIcon />
          </button>
        </Tooltip>
      )}
      {/* The kebab's popup — `ContextMenu` itself, never a second menu implementation
          (ADR 0046). Its items are recomputed from the registry on every render while
          open, the exact refresh rule the right-click menu follows, so a row's greyed
          state stays live. Rendered inside the toolbar's root on purpose:
          `toolbarItems()` already excludes buttons inside a `[role="menu"]`, so the
          menu's rows stay out of the bar's roving arrow order, and `onKeyDown` already
          stands aside for them; the menu is `position: fixed`, so where it sits in the
          DOM does not move it. */}
      {built && kebabNeeded && overflowAt && (
        <ContextMenu
          // A fresh opening is a fresh menu, the same keying rule `EditorPage` uses.
          key={`overflow-${overflowAt.x}-${overflowAt.y}`}
          label={built.label}
          items={menuRows}
          x={overflowAt.x}
          y={overflowAt.y}
          onClose={closeOverflow}
        />
      )}
    </div>
  )
}
