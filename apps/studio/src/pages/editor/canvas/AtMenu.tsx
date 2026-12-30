/**
 * THE "@" MENU'S SURFACE — a small list hanging from the caret (ADR 0145).
 *
 * Precedent: Google Docs' own `@` menu — a caret-anchored list that filters as you keep
 * typing, with the writer's cursor never leaving the text — checked in
 * `research/inline-slash-commands.md` (§1–§3 for the trigger/filter/Escape conventions,
 * §7b for Docs' smart chips, the one prose-tool `@` found anywhere, and §7's finding
 * that Docs ships `@` and has never shipped `/`). Its keyboard and ARIA contract is the
 * APG combobox-with-listbox pattern that same entry names as the only applicable one
 * (§3, "Accessibility"), already implemented in this studio by `app/CommandPalette.tsx`
 * — the SAME pattern, in the other one of its two shapes.
 *
 * ── WHY THIS IS NOT `ContextMenu` OR `CommandPalette` ─────────────────────────────
 *
 * Both were weighed; each is the wrong shape for one hard reason, and the reason is the
 * same in both cases: **the keyboard must stay in the writing.**
 *
 *  · `ContextMenu` is the APG MENU pattern, where focus moves onto the rows. Move focus
 *    there and the next keystroke goes to the menu instead of the document, so filtering
 *    as you type — the whole point of a trigger menu — becomes impossible.
 *  · `CommandPalette` is the right PATTERN (combobox + listbox, options that are never
 *    focused, `aria-activedescendant` naming the active one) but the wrong SURFACE: it
 *    is a modal dialog with its own input, centred over the screen. §T6 said so directly
 *    — "architecturally the wrong shape for the POPUP itself".
 *
 * So this is the third floating surface, and it is declared as one: a row in
 * `app/patterns.test.ts` names the two homes a combobox listbox may come from, and a
 * fourth hand-rolled one fails the build. What it does NOT re-implement is placement —
 * that goes through `shared/floatingMenu.ts` like every other floating thing here.
 *
 * ── THE COMBOBOX IS THE MANUSCRIPT ITSELF ────────────────────────────────────────
 *
 * There is no input box to put `role="combobox"` on: the writer is typing into the
 * document. So the ARIA goes onto the contenteditable element for exactly as long as the
 * menu is open, and comes straight back off — which is how a rich-text editor with a
 * mention popup is expected to announce itself, and the only reading of the APG pattern
 * that is true here. `aria-activedescendant` names the highlighted row, which stays
 * unfocused, exactly as the palette's rows do.
 *
 * ── IT ALSO HANGS OVER HELD WORDS NOW (ADR 0145 addendum 2) ──────────────────────
 *
 * A trigger typed OVER a selection holds the words instead of replacing them, so this
 * same surface opens beside the END of that range rather than beside a caret. Nothing
 * about the list changes — the rows, the filter, the keyboard and the ARIA are one
 * contract for both modes. One sentence differs: Escape's promise, which at a caret is
 * "keep the character you typed" and over held words is "keep your words", because in
 * held mode no character was ever typed into the script. The wrap rule itself is VS
 * Code's `editor.autoSurround` (`research/inline-syntax-and-ghosted-markers.md`).
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Words } from '@katib/ui'
import { fuzzyMatchScore } from '@/shared/fuzzyMatch'
import { ABOVE_CARET, AT_CARET, floatingMenuStyle, useFloating } from '@/shared/floatingMenu'
import { type MenuBarAction, type MenuBarItem } from '../MenuBar'
import { type AtMenuBox } from './atTrigger'
import { type AtMenuOpen } from './useProseCanvas'

/** The listbox's own id — what the manuscript's `aria-controls` points at while open. */
const LISTBOX_ID = 'at-menu-listbox'

const optionId = (id: string): string => `at-menu-option-${id}`

export interface AtMenuProps {
  /** The live trigger: what has been typed after the `@`, and where to hang. */
  open: AtMenuOpen | null
  /** The rows, resolved from the one command registry by the shell. */
  build: () => { label: string; items: MenuBarItem[] }
  /** The box the plugin reads to ask whether the menu used a navigation key. */
  box: AtMenuBox
  /** The manuscript element, so the combobox ARIA can ride on it while open. */
  editorEl: HTMLElement | null
  /** A row was chosen: take the typed text back out, then run it. */
  onChoose: (item: MenuBarAction) => void
  /**
   * The rows Tab can open an INLINE ENTRY for (unit 2, ADR 0145 addendum 3) — the acts
   * that carry text of their own. Data from the shell (`contextMenus.ts`), the same way
   * the rows themselves are.
   */
  entryIds?: ReadonlySet<string>
  /** Tab on an entry-capable row: close this list and start typing the act's text. */
  onEntry?: (item: MenuBarAction) => void
  /** Close and change nothing — Escape, or a click away. */
  onDismiss: () => void
  /**
   * A phone's form of the list (the phone design's §6.11): as wide as the field it belongs to,
   * above it where it fits, and each option drawn by the caller as the phone's own row. The
   * listbox, its keys and its ARIA stay this file's.
   */
  form?: AtMenuForm
}

export interface AtMenuForm {
  /** The field's width, which the list takes. */
  width: number
  /** An option's class and what it holds; `active` is the row the keys stand on. */
  option: (row: MenuBarAction, active: boolean) => { className: string; content: ReactNode }
}

/**
 * The rows that survive the filter, in registry order.
 *
 * Separators are dropped the moment there is a query: a rule between two groups says
 * nothing once the list is three rows long, and a filtered list that kept them would
 * show rules with nothing between them. With no query at all the menu is the whole
 * bounded list, and the groups read as they do everywhere else.
 */
export function filterAtMenuRows(items: readonly MenuBarItem[], query: string): MenuBarItem[] {
  const trimmed = query.trim()
  if (!trimmed) return items.filter((item) => item.kind !== 'submenu')
  const scored: { item: MenuBarAction; score: number }[] = []
  for (const item of items) {
    if (item.kind !== 'action') continue
    const score = fuzzyMatchScore(trimmed, item.label)
    if (score === null) continue
    scored.push({ item, score })
  }
  // A stable sort by score keeps registry order inside one score band, so the rows do
  // not jump around under the writer's eye as they type another character.
  return scored.sort((a, b) => a.score - b.score).map((entry) => entry.item)
}

/** Every row a keypress can land on — separators are passed over, as in any menu. */
function actionsOf(rows: readonly MenuBarItem[]): MenuBarAction[] {
  return rows.filter((row): row is MenuBarAction => row.kind === 'action')
}

export function AtMenu({ open, build, box, editorEl, onChoose, entryIds, onEntry, onDismiss, form }: AtMenuProps) {
  const dropRef = useRef<HTMLDivElement>(null)
  const rowRefs = useRef(new Map<string, HTMLDivElement | null>())
  const [highlighted, setHighlighted] = useState(0)

  const query = open?.query ?? ''
  const built = open ? build() : null
  const rows = useMemo(
    () => (built ? filterAtMenuRows(built.items, query) : []),
    // `built.items` is rebuilt from the registry on every render — a new array identity
    // each time — so the query is what the list really depends on. Same reasoning as
    // `ContextMenu`'s own placement effect, which learned this the hard way.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query, open !== null],
  )
  const actions = actionsOf(rows)

  // A shorter list can leave the highlight past the end; typing another character
  // starts the reading again at the top, which is what every filtering list does.
  useEffect(() => {
    setHighlighted(0)
  }, [query])

  const active = actions[Math.min(highlighted, Math.max(actions.length - 1, 0))]

  /**
   * THE KEYBOARD, ANSWERED THROUGH THE PLUGIN'S BOX. The keys arrive at the document
   * (the caret never left it), so the plugin asks this menu whether it wants each one.
   * Returning true is what makes ProseMirror call `preventDefault` — which is why
   * ArrowDown does not also walk the caret out of the paragraph.
   */
  useEffect(() => {
    if (!open) {
      box.onKey = null
      return
    }
    box.onKey = (key: string): boolean => {
      switch (key) {
        case 'ArrowDown':
          setHighlighted((h) => Math.min(h + 1, Math.max(actions.length - 1, 0)))
          return true
        case 'ArrowUp':
          setHighlighted((h) => Math.max(h - 1, 0))
          return true
        case 'Home':
          setHighlighted(0)
          return true
        case 'End':
          setHighlighted(Math.max(actions.length - 1, 0))
          return true
        case 'Enter':
          if (active && !active.disabled) onChoose(active)
          // Claimed either way: Enter on a greyed row must not also start a paragraph.
          return true
        case 'Tab':
          // While the list is open, Tab NEVER leaves the manuscript (owner catch,
          // 2026-08-29, ADR 0145 addendum 4 — the first rule let Tab fall through on
          // ordinary rows and threw focus out of the editor mid-flow). Real completion
          // lists claim it: VS Code's completion ACCEPTS on Tab, and its snippet
          // convention opens the entry when the act carries text of its own. Escape
          // remains the keyboard's way out (WCAG 2.1.2 needs an exit, not Tab), and
          // once the list closes Tab's standing meaning returns.
          if (active && !active.disabled) {
            if (entryIds?.has(active.id) && onEntry) onEntry(active)
            else onChoose(active)
          }
          // Claimed either way — a greyed row or an empty list must not eject focus.
          return true
        case 'Escape':
          // The literal-`@` route (Notion's own convention): close, keep the text.
          onDismiss()
          return true
        default:
          return false
      }
    }
    return () => {
      box.onKey = null
    }
  }, [open, box, actions.length, active, onChoose, entryIds, onEntry, onDismiss])

  /**
   * The manuscript wears the combobox ARIA only while the menu is open. Written with
   * `setAttribute` rather than JSX because the element belongs to ProseMirror, not to
   * React — and taken off again on the way out, so a screen reader is never told the
   * writing surface is a combobox when there is no list behind it.
   */
  useEffect(() => {
    if (!editorEl) return
    if (!open) return
    editorEl.setAttribute('role', 'combobox')
    editorEl.setAttribute('aria-expanded', 'true')
    editorEl.setAttribute('aria-controls', LISTBOX_ID)
    editorEl.setAttribute('aria-autocomplete', 'list')
    editorEl.setAttribute('aria-haspopup', 'listbox')
    return () => {
      editorEl.removeAttribute('role')
      editorEl.removeAttribute('aria-expanded')
      editorEl.removeAttribute('aria-controls')
      editorEl.removeAttribute('aria-autocomplete')
      editorEl.removeAttribute('aria-haspopup')
      editorEl.removeAttribute('aria-activedescendant')
    }
  }, [editorEl, open])

  useEffect(() => {
    if (!editorEl || !open) return
    if (active) editorEl.setAttribute('aria-activedescendant', optionId(active.id))
    else editorEl.removeAttribute('aria-activedescendant')
  }, [editorEl, open, active])

  const placed = useFloating(open ? { ...open.caret, right: open.caret.left } : null, dropRef, form ? ABOVE_CARET : AT_CARET)

  /**
   * KEEP THE WRITING'S OWN CARET. A mousedown anywhere in this box would blur the
   * document — and a blur closes the menu, so the click that meant to choose a row
   * would land on nothing. Refusing the pointer's default is the fix every menu clicked
   * from inside a text surface uses.
   *
   * Bound imperatively rather than as a JSX handler because it is exactly NOT an
   * interaction: the box is not a control (the listbox inside it is), and a handler on
   * the wrapper would be describing one that does not exist.
   */
  useEffect(() => {
    const el = dropRef.current
    if (!el) return
    const keepCaret = (event: MouseEvent) => event.preventDefault()
    el.addEventListener('mousedown', keepCaret)
    return () => el.removeEventListener('mousedown', keepCaret)
  }, [open])

  // Walk the highlighted row into view, the same `block: 'nearest'` reveal the palette
  // and the menus already use. Kept by REF rather than found by selector: a command id
  // is not a CSS identifier (`edit.link.m1` reads as a class chain).
  useEffect(() => {
    if (!active) return
    rowRefs.current.get(active.id)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  if (!open || !built) return null

  return createPortal(
    <div
      ref={dropRef}
      className={form ? 'at-menu at-menu--phone' : 'at-menu'}
      style={form ? { ...floatingMenuStyle(placed), inlineSize: form.width } : floatingMenuStyle(placed)}
    >
      <div id={LISTBOX_ID} className="at-menu__list" role="listbox" aria-label={built.label}>
        {rows.map((row) => {
          if (row.kind === 'separator') {
            return <div key={row.id} className="at-menu__sep" role="separator" />
          }
          if (row.kind === 'submenu') return null
          const isActive = active?.id === row.id
          const drawn = form?.option(row, isActive)
          if (drawn)
            return (
              // The same option as below, in the phone's row (`form`).
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
              <div
                key={row.id}
                id={optionId(row.id)}
                role="option"
                aria-selected={isActive}
                aria-disabled={row.disabled || undefined}
                className={drawn.className}
                onMouseEnter={() => setHighlighted(actions.indexOf(row))}
                onClick={() => {
                  if (!row.disabled) onChoose(row)
                }}
              >
                {drawn.content}
              </div>
            )
          return (
            // A listbox option is deliberately NOT focusable: focus stays in the
            // manuscript and the active row is named by `aria-activedescendant`, which
            // is the APG combobox pattern — the same exception `CommandPalette` takes,
            // for the same reason, one row of the same table.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
            <div
              key={row.id}
              id={optionId(row.id)}
              role="option"
              aria-selected={isActive}
              // `aria-disabled`, never the disabled attribute: a greyed row still has to
              // be readable and still has to say why (ADR 0047).
              aria-disabled={row.disabled || undefined}
              className={isActive ? 'at-menu__row is-active' : 'at-menu__row'}
              onMouseEnter={() => setHighlighted(actions.indexOf(row))}
              onClick={() => {
                if (!row.disabled) onChoose(row)
              }}
            >
              <Words className="w-value at-menu__label">{row.label}</Words>
              {row.disabled && row.disabledReason ? (
                <span className="w-meta at-menu__why">{row.disabledReason}</span>
              ) : null}
              {!row.disabled && row.shortcut ? (
                <span className="w-meta at-menu__shortcut">{row.shortcut}</span>
              ) : null}
            </div>
          )
        })}
        {rows.length === 0 ? (
          <div className="w-empty at-menu__empty">
            {/* Escape's promise, and it differs by mode: at a caret it keeps the typed
                character, over held words there is no typed character — the words and
                the selection simply stay (ADR 0145 addendum 2). */}
            {open.held
              ? 'No match — press Escape to keep your words.'
              : `No match — press Escape to keep the “${open.char}”.`}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
