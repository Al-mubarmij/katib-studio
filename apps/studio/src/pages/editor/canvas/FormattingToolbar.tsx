/**
 * THE STANDARD FORMATTING TOOLBAR (F5; C-053).
 *
 * A persistent bar above the manuscript — Scrivener's Format Bar position — the
 * studio's one surface for formatting since the floating selection bar was removed
 * (ADR 0055). It always ran through the SAME state and the SAME registry commands the
 * bar used rather than a wiring seam of its own (ADR 0013), which is what let ADR 0055
 * remove that second surface with nothing to rewire underneath it. Order is
 * **B I U │ Highlight▾ Colour▾ │ ⟵ ⟶ │ Link · Comment │ the five action icons**, dividers
 * between weakly-coupled groups — the first one comes from the marks row itself, which
 * knows where its plain toggles end and its two split buttons begin.
 *
 * Precedent: Google Docs' single persistent toolbar for the visible set
 * (research/toolbars-and-formatting-controls.md, first and seventh passes); the five
 * action glyphs transcribed from Lucide and Fluent UI CommandBar's dynamic overflow +
 * PatternFly's Toolbar/Overflow-menu for the narrow-width kebab, both in
 * research/icon-systems.md (G12 section, 2026-08-27); the paragraph-direction pair from
 * Word's Home ▸ Paragraph buttons, Google Docs' Paragraph direction and LibreOffice's
 * Formatting-bar pair (research/arabic-invocable-operations.md, 2026-09-04).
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
 * matching "the actions you reach for least are the first to go" (§G12). Past the five
 * actions the same order goes on: Comment, then Link, then the direction pair, each
 * becoming a row of the same menu with its glyph, its greyed reason and, for a direction,
 * its tick. So the bar fits a phone's window, where the desk's bar ran 99px past 375
 * (ADR 0247), until PH-2's bar above the keyboard takes this bar's place there; the marks
 * never tuck, and with the kebab they need about 335px. The
 * mechanism — the converging measure loop, the `ResizeObserver` reset, the kebab's
 * anchor-and-latch state — began here and now lives in `shared/overflowCollapse.ts`
 * (its head comment carries the full story), extracted when the status bar became
 * the second surface that collapses instead of clipping (ADR 0137 addendum) and
 * guarded by `patterns.test.ts` so a third copy fails the build. jsdom has neither
 * layout nor `ResizeObserver` (HANDOFF constraint 7, blindness 6), so there the
 * count stays 0 and every button renders — the geometry claim is proven in the
 * real-browser suite (`e2e/toolbar.spec.ts`), never here.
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
 * source it came from, and it draws the chain-link glyph for it.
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
 *
 * ── ON A PHONE: THE BAR ABOVE THE KEYBOARD (the phone design's §6.4) ──────────────────
 *
 * Under 600px this bar does not draw above the page at all (ADR 0247 point 5): the same
 * component instead draws the bar that stands on the keyboard while the writer writes —
 * `keyboard` replaces the whole render. Seven 44px targets: Aa, B, I │ Comment ("View
 * comment" when the caret sits in commented words) │ + │ Undo, Redo. "Aa" and "+" open the
 * Format and Insert sheets IN THE KEYBOARD'S PLACE (`pages/phone/keyboardSheets.tsx`,
 * fetched only once either is first pressed, ADR 0129) rather than as a floating menu or a
 * panel sheet — the studio's own mechanism (principle 7), because a panel over the page
 * would cost the writer's lines the keyboard has already taken. The Format sheet holds the
 * bar's own marks and the direction pair, in the desk's order and words; Insert holds the
 * desk's Insert and Edit acts, the registry's own rows (`app/phoneMenus.ts`). One toolbar,
 * one keyboard contract, two renderings (ADR 0046).
 *
 * The bar itself does not move while a sheet stands in the keyboard's place — the keyboard
 * has gone down, but the writer's eye is still on the line it was next to. The layer around
 * the bar and its sheet remembers the bar's own position the moment either sheet opens
 * (`frozenTop`, set from the bar's measured top) and holds it there with `inset-block-start`
 * while the sheet fills every pixel below it down to the true screen foot, in place of the
 * keyboard `--visual-keyboard` no longer reports as covered.
 *
 * The phone rendering's own grounding is a code comment beside `if (keyboard)`, below, not
 * a line here: this head comment is the file's ONE declared precedent (ADR 0237's old rule,
 * `research/toolbars-and-formatting-controls.md`, above), which is the desk form's alone —
 * the desk kebab's own strings (`More actions`, and the rest) are not yet re-checked against
 * a named record, so the file stays a LEGACY row until a future unit re-grounds it whole.
 */
import { lazy, Suspense, useEffect, useState, type ComponentType, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { type ParagraphDirection, type TextMarkKind } from '@katib/core'
import { ADD_COMMENT_SHORTCUT, type ControlAvailability } from '@/shared/commandFacts'
import {
  CaptionsIcon,
  ClapperboardIcon,
  CommentIcon,
  DirectionLtrIcon,
  DirectionRtlIcon,
  LinkIcon,
  LockIcon,
  MoreIcon,
  QuoteIcon,
  VolumeIcon,
} from '@/shared/icons'
import {
  useKebabMenu,
  useOverflowCollapse,
  withoutOrphanSeparators,
} from '@/shared/overflowCollapse'
import { formatShortcut, tooltipWith } from '@/shared/shortcutLabel'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu, type BuiltContextMenu, type ScreenBarActs } from '../ContextMenu'
import { type MenuBarAction, type MenuBarItem } from '../MenuBar'
import { FormatMarkControls } from './FormatMarkControls'
import { type SwatchMemory } from './swatches'
import './FormattingToolbar.css'

/**
 * `KeyboardBar` and `KeyboardFormatSheet` stay DEFINED here, at this component's own call
 * site (`ProseCanvas.tsx` builds them, passed in as `keyboard`/`formatSheet` props below), even
 * though `KeyboardToolbar` (`pages/phone/keyboardSheets.tsx`) is what actually reads their
 * shape now: `startupChunks.test.ts`'s import walk reads the SOURCE, not the built graph, and
 * cannot tell a value import from a type-only one, so a phone module importing FROM this desk
 * file (as `keyboardSheets.tsx` does, for these two types) is invisible to it — the walk only
 * follows edges OUTWARD from the entry — where the reverse would wrongly mark `keyboardSheets.tsx`
 * itself as statically reachable from the desk.
 */
export interface KeyboardBar {
  /** Undo and Redo — two of the four rows `buildPhoneBarActs` resolves; Save and Properties
   *  are the top bar's own. */
  acts?: () => ScreenBarActs | null
  /** The caret sits in commented words: the Comment button reads "View comment". */
  commentPicked?: boolean
  /** "View comment" was pressed: the thread of the comment the caret is in, in the Comments
   *  sheet (P2B; `a-comment-on-a-phone.md` row 6). */
  onViewComment?: () => void
  /** The Insert sheet's rows, resolved live (`app/phoneMenus.ts`'s `buildPhoneInsertMenu`).
   *  Absent, "+" does not draw. */
  insertMenu?: () => BuiltContextMenu
  /** Another bar stands in this one's place on the keyboard (a finding at the page's foot,
   *  the phone design's §6.13): this one gives way. */
  away?: boolean
  /** A commenter's page takes no keyboard, so the writing never holds the focus: the bar
   *  stands at the page's foot while words are selected, for its Comment (the owner,
   *  2026-09-28). */
  shownWithoutKeyboard?: boolean
}

/** The Format sheet's own quiet routes and its way back to the keyboard (head comment). */
export interface KeyboardFormatSheet {
  onToggleMarkQuietly: (kind: TextMarkKind, value?: string) => void
  onSetDirectionQuietly: (dir: ParagraphDirection | null) => void
  onClearFormattingQuietly: () => void
  /** Format ▸ Arabic's rows, resolved live (`app/phoneMenus.ts`'s `buildPhoneFormatArabic`). */
  arabicMenu: () => BuiltContextMenu
  /** "Show keyboard", or one of the bar's own sheets ran an act: the sheet goes, the
   *  keyboard and the caret come back. */
  onReturn: () => void
}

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
 * The paragraph-direction pair, in on-screen order (ADR 0175). Right-to-left first,
 * which is Word's own order in Home ▸ Paragraph and LibreOffice's in its Formatting
 * bar; Google Docs and Pages order theirs the same way. The labels are Word's words,
 * not this studio's invention — "Right-to-Left Text Direction" and "Left-to-Right Text
 * Direction", said the way the rest of this chrome says a label
 * (research/arabic-invocable-operations.md).
 */
const DIRECTION_BUTTONS: readonly {
  dir: ParagraphDirection
  label: string
  Glyph: ComponentType<{ className?: string; size?: number }>
}[] = [
  { dir: 'rtl', label: 'Right-to-left text direction', Glyph: DirectionRtlIcon },
  { dir: 'ltr', label: 'Left-to-right text direction', Glyph: DirectionLtrIcon },
]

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
  /** Passed straight through to `FormatMarkControls` — see its own doc (ADR 0002). */
  emphasisOffered?: boolean
  /**
   * The paragraph the caret sits in, and the way to set it (ADR 0175). `value` is the
   * override that paragraph carries, or null for auto — the browser's own first-strong
   * inference, which is what every paragraph had before this. `onSet(null)` returns it
   * there. Absent — a bare mount with no canvas — the pair does not render, the same
   * rule Link, Comment and the five actions follow.
   */
  direction?: {
    value: ParagraphDirection | null
    availability: ControlAvailability
    onSet: (dir: ParagraphDirection | null) => void
  }
  /**
   * The five selection-action rows (ADR 0136 + its addendum), resolved live by the
   * shell so a greyed row carries the registry's own reason. They render as the bar's
   * own trailing ICON buttons; only when the bar cannot fit them does the trailing
   * subset collapse into the "More actions" kebab (the responsive overflow — see the
   * head comment). Absent — a bare mount with no shell — neither the buttons nor the
   * kebab render, the same rule Link and Comment follow.
   */
  overflowMenu?: () => BuiltContextMenu
  /**
   * At a phone's width: draw the bar above the keyboard instead of the desk bar above the
   * page (head comment; the phone design's §6.4). Absent, the desk's bar, as above.
   */
  keyboard?: KeyboardBar
  /**
   * The Format sheet's own way into the page: a mark or a direction set there leaves the
   * keyboard down (the sheet stands in its place), and any of the bar's own sheets closing
   * puts the caret back where it was. Required for "Aa" to draw at all — a bare mount with
   * no canvas has nothing for the sheet to act on.
   */
  formatSheet?: KeyboardFormatSheet
  /**
   * Format or Insert stands in the keyboard's place (§6.6): the page's own focus check does
   * not see it (the sheet blurred the editor to open), so the top bar (`documentScreen.tsx`)
   * takes this as a second "the keyboard is up" — the same reason it already takes `findOpen`
   * for Find (mocks 14, 15: the top bar stays Writing, ⋯ and Done, while a sheet is open).
   */
  onSheetOpenChange?: (open: boolean) => void
  /**
   * The top bar's Done, while a sheet stands in the keyboard's place: the register seam
   * `registerFormatting` and its neighbours already use (`EditorPage.tsx`), so Done can end
   * the sheet the same way it ends the writing's own focus — without calling back into the
   * sheet's own `onReturn`, which would raise the keyboard right back up.
   */
  registerEndKeyboardSheet?: (end: (() => void) | null) => void
}

/** The entire bar above the keyboard (`pages/phone/keyboardSheets.tsx`'s `KeyboardToolbar`),
 *  fetched only when this component's `keyboard` prop is set — never by the desk (ADR 0129,
 *  ADR 0247 point 8). It renders `FormatSheet`/`InsertSheet` itself, the same chunk, so a
 *  phone pays for the bar and both sheets in one fetch. */
const LazyKeyboardToolbar = lazy(() =>
  import('@/pages/phone/keyboardSheets').then((module) => ({ default: module.KeyboardToolbar })),
)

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
  emphasisOffered,
  direction,
  overflowMenu,
  keyboard,
  formatSheet,
  onSheetOpenChange,
  registerEndKeyboardSheet,
}: FormattingToolbarProps) {
  const [tabStop, setTabStop] = useState(0)

  // Resolved fresh on every render — the buttons' labels and greyed states must stay
  // as live as the menu rows always were (the right-click menu's own refresh rule).
  const built = overflowMenu ? overflowMenu() : null
  const rows = built?.items ?? []
  const glyphActionCount = rows.filter((i) => i.kind === 'action' && ACTION_ICONS[i.id]).length

  // The bar's own controls that tuck away after the five actions, in on-screen order, each
  // as the menu row it becomes (head comment): the direction pair, then Link and Comment.
  const tail: { key: string; group: 'direction' | 'anchored'; row: MenuBarAction }[] = []
  if (direction) {
    for (const { dir, label, Glyph } of DIRECTION_BUTTONS) {
      tail.push({
        key: `direction-${dir}`,
        group: 'direction',
        row: {
          kind: 'action',
          id: `format.direction.${dir}`,
          label,
          checked: direction.value === dir,
          disabled: !direction.availability.enabled || undefined,
          disabledReason: direction.availability.whyDisabled,
          icon: <Glyph />,
          run: () => direction.onSet(direction.value === dir ? null : dir),
        },
      })
    }
  }
  if (onLinkSourcePassage) {
    tail.push({
      key: 'link',
      group: 'anchored',
      row: {
        kind: 'action',
        id: 'edit.linkSourcePassage',
        label: 'Link source passage',
        disabled: !anchored.enabled || undefined,
        disabledReason: anchored.whyDisabled,
        icon: <LinkIcon />,
        run: onLinkSourcePassage,
      },
    })
  }
  if (onAddComment) {
    tail.push({
      key: 'comment',
      group: 'anchored',
      row: {
        kind: 'action',
        id: 'edit.addComment',
        label: 'Add comment',
        shortcut: formatShortcut(ADD_COMMENT_SHORTCUT),
        disabled: !anchored.enabled || undefined,
        disabledReason: anchored.whyDisabled,
        icon: <CommentIcon />,
        run: onAddComment,
      },
    })
  }

  // ── The responsive collapse (head comment; §G12) — the shared mechanism, since the
  // status bar became its second consumer (`shared/overflowCollapse.ts`) ────────────
  const { rootRef, hiddenCount } = useOverflowCollapse<HTMLDivElement>(glyphActionCount + tail.length)
  const visibleTarget = Math.max(0, glyphActionCount - hiddenCount)
  const tuckedTail = tail.slice(tail.length - Math.max(0, hiddenCount - glyphActionCount))
  const tucked = new Set(tuckedTail.map((item) => item.key))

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
  // The menu holds what was pushed off, in the bar's own order: the direction pair, Link and
  // Comment, then the actions, a rule between the groups as on the bar.
  const tailRows: MenuBarItem[] = []
  tuckedTail.forEach((item, index) => {
    if (index > 0 && tuckedTail[index - 1]?.group !== item.group) tailRows.push({ kind: 'separator', id: `tucked-${item.group}` })
    tailRows.push(item.row)
  })
  const menuRows = withoutOrphanSeparators<MenuBarItem>([
    ...tailRows,
    { kind: 'separator', id: 'tucked-actions' },
    ...menuSlice,
  ]).map((item) => {
    if (item.kind !== 'action') return item
    const Glyph = ACTION_ICONS[item.id]
    // The collapsed row keeps the glyph its button wears — Material's own menu-row
    // form, the one the library card's Download row already uses (ADR 0138).
    return Glyph ? { ...item, icon: <Glyph /> } : item
  })
  const kebabNeeded = menuRows.some((i) => i.kind === 'action')

  // The kebab's menu (ADR 0136 addendum): the shared anchor-and-latch state —
  // `ContextMenu`, a pointer-anchored component, opens under the button the way a
  // menu-bar drop opens under its title, and a kebab that vanished mid-open (the bar
  // widened) takes its menu with it.
  const kebab = useKebabMenu(kebabNeeded)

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

  // A control the writer reaches by any route becomes the bar's current item: the keyboard
  // landing on it, and a press, which moves no focus (every button here keeps the writer's
  // selection). So Escape from a menu opened by a press returns to that button as the
  // bar's one tab stop, and Tab back into the bar finds the control last used (APG
  // Toolbar: re-entry may restore the control that last had focus).
  const makeCurrent = (target: EventTarget) => {
    if (!(target instanceof Element)) return
    const button = target.closest('button')
    const index = button ? toolbarItems(rootRef.current).indexOf(button) : -1
    if (index >= 0) setTabStop(index)
  }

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

  // ON A PHONE (head comment): the entire bar above the keyboard is `KeyboardToolbar`
  // (`pages/phone/keyboardSheets.tsx`), lazy-imported so the desk's chunk never carries it
  // (ADR 0129, ADR 0247 point 8) — the roving tab stop above is still computed here and
  // passed across the boundary as props, so Tab and the arrow keys behave exactly as they
  // did when this branch was inline.
  if (keyboard) {
    return (
      <Suspense fallback={null}>
        <LazyKeyboardToolbar
          activeMarks={activeMarks}
          onToggleMark={onToggleMark}
          onAddComment={onAddComment}
          marks={marks}
          anchored={anchored}
          selectionToken={selectionToken}
          lastSwatch={lastSwatch}
          onSwatchPicked={onSwatchPicked}
          emphasisAllowed={emphasisAllowed}
          emphasisOffered={emphasisOffered}
          direction={direction}
          keyboard={keyboard}
          formatSheet={formatSheet}
          onSheetOpenChange={onSheetOpenChange}
          registerEndKeyboardSheet={registerEndKeyboardSheet}
          rootRef={rootRef}
          onKeyDown={onKeyDown}
          makeCurrent={makeCurrent}
        />
      </Suspense>
    )
  }

  return (
    <div
      className="pc-toolbar"
      role="toolbar"
      aria-label="Formatting"
      ref={rootRef}
      onKeyDown={onKeyDown}
      onFocus={(event) => makeCurrent(event.target)}
      onMouseDown={(event) => makeCurrent(event.target)}
    >
      <FormatMarkControls
        activeMarks={activeMarks}
        onToggleMark={onToggleMark}
        availability={marks}
        selectionToken={selectionToken}
        lastSwatch={lastSwatch}
        onSwatchPicked={onSwatchPicked}
        emphasisAllowed={emphasisAllowed}
        emphasisOffered={emphasisOffered}
      />
      {direction && DIRECTION_BUTTONS.some(({ dir }) => !tucked.has(`direction-${dir}`)) && (
        <>
          <span className="pc-toolbar-sep" aria-hidden="true" />
          {/* PARAGRAPH DIRECTION (ADR 0175) — the one Arabic control every shipping
              product puts on a toolbar, and the only paragraph-level control on this
              bar, which is why it takes a divider of its own between the character
              marks and the two anchored acts. TWO buttons rather than one cycling
              control: Word's Home ▸ Paragraph pair is the transcribed form, and Docs,
              Pages, LibreOffice and InDesign all ship a control per direction too.
              Pressing the one already pressed hands the paragraph back to auto — the
              studio's own second-press-goes-home rule, which is also the only way to
              reach auto again once a direction is set. */}
          {DIRECTION_BUTTONS.filter(({ dir }) => !tucked.has(`direction-${dir}`)).map(({ dir, label, Glyph }) => (
            <Tooltip
              key={dir}
              label={direction.availability.enabled ? label : direction.availability.whyDisabled}
            >
              <button
                type="button"
                className="pc-toolbar-btn"
                aria-label={label}
                aria-pressed={direction.value === dir}
                aria-disabled={!direction.availability.enabled || undefined}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  if (!direction.availability.enabled) return
                  direction.onSet(direction.value === dir ? null : dir)
                }}
              >
                <Glyph />
              </button>
            </Tooltip>
          ))}
        </>
      )}
      {((onLinkSourcePassage && !tucked.has('link')) || (onAddComment && !tucked.has('comment'))) && (
        <span className="pc-toolbar-sep" aria-hidden="true" />
      )}
      {onLinkSourcePassage && !tucked.has('link') && (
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
      {onAddComment && !tucked.has('comment') && (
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
      {(barRows.length > 0 || kebabNeeded) && <span className="pc-toolbar-sep" aria-hidden="true" />}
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
            aria-expanded={kebab.at !== null}
            ref={kebab.buttonRef}
            // Keep the manuscript selection — the rows act on it — same as every
            // button on this bar (the hook's own preventDefault does it).
            onMouseDown={kebab.onKebabMouseDown}
            onClick={kebab.onKebabClick}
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
      {kebabNeeded && kebab.at && (
        <ContextMenu
          // A fresh opening is a fresh menu, the same keying rule `EditorPage` uses.
          key={`overflow-${kebab.at.x}-${kebab.at.y}`}
          label={built?.label ?? 'More actions'}
          items={menuRows}
          x={kebab.at.x}
          y={kebab.at.y}
          onClose={kebab.close}
        />
      )}
    </div>
  )
}
