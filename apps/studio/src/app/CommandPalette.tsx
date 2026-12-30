import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { fieldDir, quotesApart, Words } from '@katib/ui'
import { outsideQuotes } from '@/shared/FactsDot'
import { lastFocusedElement } from '@/shared/focusHistory'
import { fuzzyMatchScore } from '@/shared/fuzzyMatch'
import { useCompactShell } from '@/shared/useCompactShell'
import { useFocusTrap } from '@/shared/useFocusTrap'
import {
  commandEnabled,
  commandLabel,
  formatShortcut,
  resolveCommands,
  type Command,
  type CommandContext,
} from './commands'

/**
 * The ⌘K command palette — the VS Code / Linear pattern: every command the studio
 * can run, one search box away, from anywhere. It runs on the SAME registry as the
 * menu bar (`commands.ts`): nothing here decides what a command is called, when it
 * applies, or what it does — it only searches and lists what the registry already
 * resolved against the live context, then runs whichever row is chosen.
 *
 * It is the one sanctioned floating surface besides menus and toasts — a menu, in
 * the pro sense: a centered, top-third panel over whichever screen is showing
 * (library or editor), opened the same way everywhere (⌘K, wired once in AppShell).
 *
 * On a phone it is the phone's window sheet, its own chunk fetched only there
 * (`PhoneCommandPalette.tsx`; the phone design's Part 8, mock 81).
 */

interface PaletteRow {
  command: Command
  label: string
}

interface PaletteGroup {
  /** The command's menu path, joined for display: 'File', 'File ▸ Export', … */
  path: string
  rows: PaletteRow[]
}

/**
 * The ranking itself now lives in `shared/fuzzyMatch.ts` (ADR 0145) so the "@" menu,
 * which sits under `pages/` and may not import from this layer, filters the same rows
 * the same way. Re-exported here because this file's own tests — and this file's own
 * history — are where the function is documented.
 */
export { fuzzyMatchScore }

/** The menu path a command lives at, for display: ['File', 'Export'] → 'File > Export'. */
function groupPath(command: Command): string {
  return command.menu.join(' > ')
}

/**
 * Every command the palette may show right now, filtered and grouped by menu path,
 * the best match first and in registry order where two match alike. Only enabled + visible commands appear: `resolveCommands`
 * already drops the invisible ones, and disabled ones are dropped here — unlike the
 * menus, the palette never shows a greyed row, it simply doesn't list it. Unlisted
 * commands (`menu: []`, no home in the menus) have nowhere to group under, so they
 * sit out of the palette too — none exist in the registry today.
 */
export function buildCommandGroups(ctx: CommandContext, query: string): PaletteGroup[] {
  const found: { path: string; row: PaletteRow; score: number }[] = []
  for (const command of resolveCommands(ctx)) {
    if (command.menu.length === 0) continue
    if (!commandEnabled(command, ctx)) continue

    const label = commandLabel(command, ctx)
    const path = groupPath(command)
    // Search the group path too, so typing "export" finds File ▸ Export's rows even
    // when a preset's own label ("Markdown (.md)") never says the word.
    const inPath = fuzzyMatchScore(query, `${path} ${label}`)
    if (inPath === null) continue
    found.push({ path, row: { command, label }, score: Math.min(inPath, fuzzyMatchScore(query, label) ?? inPath) })
  }
  const groups = new Map<string, PaletteGroup>()
  for (const { path, row } of found.sort((a, b) => a.score - b.score)) {
    const group = groups.get(path)
    if (group) group.rows.push(row)
    else groups.set(path, { path, rows: [row] })
  }
  return [...groups.values()]
}

/** Every row across every group, in display order — what arrow keys move through. */
function flattenRows(groups: PaletteGroup[]): PaletteRow[] {
  return groups.flatMap((g) => g.rows)
}

const optionId = (id: string): string => `cmdk-option-${id}`

export interface CommandPaletteProps {
  open: boolean
  ctx: CommandContext
  onClose: () => void
}

// The phone's form (the head comment), fetched only under 600px.
const PhoneCommandPalette = lazy(() => import('./PhoneCommandPalette'))

export function CommandPalette(props: CommandPaletteProps) {
  const phone = useCompactShell()
  if (!phone) return <DeskCommandPalette {...props} />
  return props.open ? (
    <Suspense fallback={null}>
      <PhoneCommandPalette ctx={props.ctx} onClose={props.onClose} />
    </Suspense>
  ) : null
}

function DeskCommandPalette({ open, ctx, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [highlighted, setHighlighted] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const rowRefs = useRef(new Map<string, HTMLDivElement | null>())
  // Where the keyboard was BEFORE we took it — so closing (however it happens) can
  // give it back. Captured on open, before we steal focus for the input.
  const previouslyFocused = useRef<HTMLElement | null>(null)

  // Before it is painted: the next key typed is already the search's.
  useLayoutEffect(() => {
    if (!open) return
    // It arrives on the press, so the page may have lost the keyboard to the body already.
    const holder = document.activeElement
    previouslyFocused.current = holder instanceof HTMLElement && holder !== document.body ? holder : lastFocusedElement()
    setQuery('')
    setHighlighted(0)
    inputRef.current?.focus()
  }, [open])

  const groups = useMemo(() => (open ? buildCommandGroups(ctx, query) : []), [open, ctx, query])
  const rows = useMemo(() => flattenRows(groups), [groups])

  // Typing (or the context changing under us) can shrink the list out from under
  // whichever row was highlighted.
  useEffect(() => {
    setHighlighted((h) => Math.min(h, Math.max(rows.length - 1, 0)))
  }, [rows.length])

  useEffect(() => {
    const row = rows[highlighted]
    if (row) rowRefs.current.get(row.command.id)?.scrollIntoView({ block: 'nearest' })
  }, [highlighted, rows])

  // The shared trap (ADR 0124): wired on the PANEL, not the input, so it also catches
  // Tab bubbling up from the input's own onKeyDown below — the input never stops
  // propagation for Tab, only for the keys it already handles itself. Real-browser
  // recon (chromium, the built bundle, 2026-08-26) found Tab walking input → the
  // listbox's own browser-assigned scrollable-region tab stop → `<body>`, clean out
  // of an open `aria-modal` dialog; this closes exactly that gap. Called unconditionally
  // (before the `open` early return below), matching the Rules of Hooks.
  const trapTab = useFocusTrap(panelRef)

  if (!open) return null

  // Close, THEN hand focus back where it came from — the same discipline the menu
  // bar uses for Rename: focus is restored first, so a command that means to move it
  // on purpose (Rename → the title field) still wins.
  const close = (after?: () => void) => {
    onClose()
    // Deferred one frame — same reason as StudioWindow's close (ADR 0126): the target
    // is still inside the `inert` shell until the close re-render commits, and
    // Firefox/WebKit refuse to focus an inert element.
    const target = previouslyFocused.current
    requestAnimationFrame(() => target?.focus())
    after?.()
  }

  const runRow = (row: PaletteRow | undefined) => {
    if (!row || !commandEnabled(row.command, ctx)) return
    close(() => row.command.run(ctx))
  }

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'Escape':
        event.preventDefault()
        close()
        break
      case 'ArrowDown':
        event.preventDefault()
        setHighlighted((h) => Math.min(h + 1, rows.length - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setHighlighted((h) => Math.max(h - 1, 0))
        break
      case 'Enter':
        event.preventDefault()
        runRow(rows[highlighted])
        break
      default:
        break
    }
  }

  const activeRow = rows[highlighted]

  return (
    // A modal scrim is not a control; it is the dead space around one. Its keyboard
    // route is Escape, handled on the input that already holds focus, so there is
    // nothing here for a reader to reach and a role would announce a button that
    // is not one.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className="cmdk-backdrop"
      onMouseDown={(event) => {
        // Only the backdrop itself dismisses — a click that lands on the panel (or
        // bubbles up from it) must not close from under the writer's cursor.
        if (event.target === event.currentTarget) close()
      }}
    >
      {/* The dialog's own focus trap (Tab wrap), which the APG requires OF a modal
          dialog and which has nowhere else to live — same shape as StudioWindow's
          panel. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={panelRef}
        className="cmdk-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={trapTab}
      >
        <input
          ref={inputRef}
          className="cmdk-input"
          type="text"
          role="combobox"
          aria-expanded={rows.length > 0}
          aria-controls="cmdk-listbox"
          aria-autocomplete="list"
          aria-activedescendant={activeRow ? optionId(activeRow.command.id) : undefined}
          placeholder="Type a command…"
          value={query}
          {...fieldDir(query)}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onInputKeyDown}
        />
        {/* The APG combobox pattern's own collapse: a truly empty listbox has no
            `role="option"` child to satisfy ARIA's required-children rule, so the
            "no results" note lives OUTSIDE the listbox (matching VS Code's quick
            pick) and the listbox itself is `hidden` rather than unmounted — it
            stays in the DOM so `aria-controls="cmdk-listbox"` keeps resolving. */}
        {rows.length === 0 ? <div className="w-empty cmdk-empty">No matching commands</div> : null}
        <div
          id="cmdk-listbox"
          className="cmdk-list"
          role="listbox"
          aria-label="Commands"
          hidden={rows.length === 0}
        >
          {groups.map((group) => (
            <div key={group.path} className="cmdk-group">
              {/* DELIBERATELY NOT wrapped with PathSeparator (ADR 0147's one named
                  in-app exclusion): this label sits inside the `role="listbox"`
                  composite, where a named generic span is an INVALID child — axe
                  flags it as `aria-required-children`, critical, on all three
                  engines (measured). ARIA composites constrain their subtree; the
                  accessible form belongs in prose and headings, not here. */}
              <div className="w-card-title cmdk-group-label">{group.path}</div>
              {group.rows.map((row) => {
                const isActive = activeRow?.command.id === row.command.id
                return (
                  // A listbox option is deliberately NOT focusable: focus stays in
                  // the input and the active row is named by aria-activedescendant,
                  // which is the APG combobox pattern. The keyboard route is the
                  // input's own onKeyDown; a tabIndex per row would break it.
                  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
                  <div
                    key={row.command.id}
                    id={optionId(row.command.id)}
                    ref={(el) => {
                      rowRefs.current.set(row.command.id, el)
                    }}
                    role="option"
                    aria-selected={isActive}
                    className={isActive ? 'cmdk-row is-active' : 'cmdk-row'}
                    onMouseEnter={() => setHighlighted(rows.indexOf(row))}
                    onClick={() => runRow(row)}
                  >
                    <Words className="w-value cmdk-row-label" text={outsideQuotes(row.label)}>{quotesApart(row.label)}</Words>
                    {row.command.shortcut ? (
                      <span className="w-meta cmdk-row-shortcut">
                        {formatShortcut(row.command.shortcut)}
                      </span>
                    ) : null}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
