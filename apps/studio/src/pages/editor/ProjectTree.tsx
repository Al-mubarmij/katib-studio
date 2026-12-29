import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { autoDir } from '@katib/ui'
import { cn } from '@katib/ui'
import { ChevronDownIcon, ChevronRightIcon, ChevronUpIcon, PlusIcon } from '@/shared/icons'
import { withPathSeparators } from '@/shared/PathSeparator'
import { type KebabMenu } from '@/shared/overflowCollapse'
import { Tooltip } from '@/shared/Tooltip'
import { DocumentNameField } from './DocumentNameField'
import { type TreeRow } from './projectTreeModel'
import { useWrites } from '@/shared/projectLimit'

/**
 * The PROJECT TREE — the Navigator's one navigation surface (ADR 0023). It replaces the
 * dock's four tabs with the shape writers already know from a binder or a file
 * explorer: the project, its documents, and what hangs off each document.
 *
 * PATTERN, not invention. It follows the WAI-ARIA Authoring Practices "Tree View"
 * pattern exactly — `role="tree"` over `role="treeitem"` rows carrying `aria-level`,
 * `aria-expanded` and `aria-selected`, with ONE tab stop and roving focus inside it:
 *
 *   ↑ / ↓        move to the previous / next VISIBLE row
 *   →            expand a collapsed row, else move to its first child
 *   ←            collapse an expanded row, else move to its parent
 *   Home / End   first / last visible row
 *   Enter        activate the row AND go there (focus follows to the destination)
 *   Space        activate the row but STAY in the tree — the "peek" gesture
 *
 * That Enter/Space asymmetry is VS Code's (`list.select` vs `list.toggleExpand`, which
 * selects with `preserveFocus`), and it gives the keyboard the same "look vs go" choice
 * the mouse gets from single versus double click — without adding any UI for it.
 *
 * The rows are rendered FLAT with `aria-level` rather than as nested lists. That is the
 * APG's own "flat" variant, and it is what keeps roving focus, scroll position and the
 * selection stable while the document underneath is being edited — a nested-list tree
 * re-parents its DOM on every change and loses both. Because the set is flat, the APG's
 * warning applies: `aria-level`, `aria-setsize` and `aria-posinset` are DECLARED, never
 * left for the browser to compute (some browser/AT pairs simply do not).
 *
 * TWO CLICK BEHAVIOURS (ledger §1.3), and the row says which it has:
 *  - a PRIMARY row goes somewhere — it opens a document, swaps the middle to a view, or
 *    reveals a list in the container that already owns it (ADR 0013);
 *  - a LOCATOR row (a section, a short-candidate) jumps to where that thing
 *    lives and PULSES it, without taking over the middle. Those rows are marked with
 *    `.is-locator` so they read as "goes there", not "opens here".
 *
 * They are not two roles — they are two default ACTIONS on one tree, which is exactly
 * how the APG's own navigation treeview and WinUI's `ItemInvoked` model it. The
 * difference shows up in ARIA as currency: `aria-current="page"` marks the ONE row
 * whose view fills the middle, and a locator row never takes it, because a jump does
 * not change what the middle is showing. `aria-selected` is the separate fact of where
 * the tree's own cursor is, and either kind of row can hold it. A third, quieter fact
 * rides on section rows only: `aria-current="location"` (ARIA's own value for "the
 * current location within an environment") marks the section the manuscript viewport
 * is showing now — the scroll-spy's answer, Word Navigation Pane's convention. It
 * colours a row that is already on screen and never scrolls the tree (ADR 0023's
 * damped auto-reveal rule stands).
 *
 * Chrome stays LTR-English (the `FR-U216` bilingual-chrome seam is a separate, unbuilt
 * owner decision), so ←/→ keep their LTR meaning. Content inside a row — a document
 * title — renders in a bidi isolate, so an Arabic title stays RTL
 * without dragging the row around it. Indentation uses a logical property.
 *
 * Precedent: a section's row copies `reference/patterns/a-section-in-the-project-tree.md`,
 * and its drag and Move pair `reference/patterns/reordering-sections-by-drag.md` (ADR 0242):
 * the label box in the title's direction, the whole title on hover when it is cut, and the
 * pair taking room from the label instead of covering it.
 */
export interface ProjectTreeProps {
  rows: readonly TreeRow[]
  /** The focused row id — the tree's single tab stop follows it (roving tabindex). */
  focusedId: string | null
  onFocusedIdChange: (id: string) => void
  /** The row whose destination is currently showing, for `aria-selected`. */
  selectedId: string | null
  expanded: ReadonlySet<string>
  onToggle: (id: string) => void
  /**
   * Run the row's action. `moveFocus` is false for the Space "peek" — the destination
   * updates but the caret stays in the tree, so the writer can keep arrowing.
   */
  onActivate: (row: TreeRow, moveFocus: boolean) => void
  /** Move one reorderable row to another's place — the binder's drag, kept (ADR 0008). */
  onReorder: (fromId: string, toId: string) => void
  /** Move a page or a folder (ADR 0259 point 12). */
  onArrange: (move: Arranged) => void
  /** A material's row was lifted, to be dropped on a section and link it (ADR 0257 VD-21). Absent
   *  for someone who may not change the project, whose rows cannot be lifted. */
  onDragMaterial?: (source: { materialId: string }) => void
  /**
   * The tree's one row-level "+" (ADR 0040 second addendum), on the Materials branch, the
   * one row carrying `addAction: 'material'`. It opens the ways a material comes in (ADR
   * 0244 §2: a file, a web address, a paste), so it is a menu button: the page owns the
   * menu and its rows, and the tree only wears the button (`useKebabMenu`'s contract).
   */
  addMaterialMenu: KebabMenu
  /**
   * The open document's name as a field, in its own row: File ▸ Rename… and the row's own
   * Rename… (`a-document-in-the-project-tree.md`, row 7), as VS Code's Explorer, the Finder
   * and Scrivener's binder rename in the row. The document's name is not a line of the page
   * (`canvas/titleOffPage.ts`), so this row is where it is renamed. `onDone` hears the new
   * name, or null when the writer kept the old one. A closed document's row, and a folder's,
   * are renamed the same way.
   */
  renaming?: { documentId: string; name: string; onDone: (name: string | null) => void }
}

/** A page to the place of another or into a folder, or a folder to the place of another. */
export type Arranged = { page: string; to: string } | { page: string; into: string | null } | { folder: string; to: string }

/** What is moved, by the group its row is in: `pages/<list>`, `folders`, or a document's sections. */
const kindOf = (row: TreeRow | undefined) => row?.reorder && (row.reorder.group.startsWith('pages/') ? 'page' : row.reorder.group === 'folders' ? 'folder' : 'section')

/** What letting `dragged` go on `row` does, or null: a section moves among its own page's, a page beside a
 *  page, into a folder or out of all of them (on the list's own row), and a folder beside a folder. */
function dropOn(dragged: TreeRow | undefined, row: TreeRow): Arranged | 'section' | null {
  const [kind, on] = [kindOf(dragged), kindOf(row)]
  if (!dragged?.reorder || dragged.id === row.id) return null
  const { id, group } = dragged.reorder
  if (kind === 'page') {
    if (row.folder !== undefined) return { page: id, into: row.folder }
    // One loose page has no place among another list's.
    if (on === 'page') return row.depth > 1 || dragged.depth > 1 || group === row.reorder!.group ? { page: id, to: row.reorder!.id } : null
    return row.takesPages && dragged.depth > 1 ? { page: id, into: null } : null
  }
  if (kind === 'folder') return on === 'folder' ? { folder: id, to: row.reorder!.id } : null
  return group === row.reorder?.group ? 'section' : null
}

/**
 * `aria-setsize` / `aria-posinset` for a FLAT tree: a row's siblings are the rows at
 * its own depth, bounded by the nearest shallower row on either side. Computed once per
 * render rather than stored on the row, so the model stays a plain list.
 */
function siblingPositions(rows: readonly TreeRow[]): { size: number; pos: number }[] {
  const out: { size: number; pos: number }[] = []
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i]
    if (!row) continue
    let size = 0
    let pos = 0
    for (let j = i; j >= 0; j -= 1) {
      const other = rows[j]
      if (!other || other.depth < row.depth) break
      if (other.depth === row.depth) {
        size += 1
        pos += 1
      }
    }
    for (let j = i + 1; j < rows.length; j += 1) {
      const other = rows[j]
      if (!other || other.depth < row.depth) break
      if (other.depth === row.depth) size += 1
    }
    out[i] = { size, pos }
  }
  return out
}

/** The disclosure triangle. Rotated by CSS when open, so one glyph serves both states. */
function Twisty() {
  return <ChevronRightIcon className="pt-twisty" />
}

export function ProjectTree({
  rows,
  focusedId,
  onFocusedIdChange,
  selectedId,
  expanded,
  onToggle,
  onActivate,
  onReorder,
  onArrange,
  onDragMaterial,
  addMaterialMenu,
  renaming,
}: ProjectTreeProps) {
  const edits = useWrites()
  // Drag-reorder state, scoped to one reorderable group at a time.
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const clearDrag = () => {
    setDraggingId(null)
    setOverId(null)
  }

  const rowEls = useRef(new Map<string, HTMLDivElement>())
  // Move DOM focus only when the tree already owns it. Otherwise selecting a row from
  // elsewhere (a jump, an open) would steal the caret out of the manuscript.
  const shouldFocus = useRef(false)

  const registerRow = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) rowEls.current.set(id, el)
    else rowEls.current.delete(id)
  }, [])

  useEffect(() => {
    if (!shouldFocus.current || !focusedId) return
    shouldFocus.current = false
    rowEls.current.get(focusedId)?.focus()
  }, [focusedId, rows])

  const move = useCallback(
    (id: string) => {
      shouldFocus.current = true
      onFocusedIdChange(id)
    },
    [onFocusedIdChange],
  )

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>, index: number) => {
    // Only the row itself navigates — a row carries its own nested buttons (the twisty,
    // the Move-up/Move-down pair), and without this guard their own Enter/Space bubbles
    // up here and both activates the ROW and calls preventDefault on the button's own
    // native activation. The same guard the binder already uses for the identical shape.
    if (event.target !== event.currentTarget) return
    // The APG's keys are unmodified. A chord belongs to the studio's one dispatcher:
    // ⌃⌘↑ moves the section (ADR 0242 §5) and must not also move the tree's focus.
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const row = rows[index]
    if (!row) return
    const isOpen = expanded.has(row.id)

    switch (event.key) {
      case 'ArrowDown': {
        const next = rows[index + 1]
        if (next) move(next.id)
        break
      }
      case 'ArrowUp': {
        const prev = rows[index - 1]
        if (prev) move(prev.id)
        break
      }
      case 'ArrowRight': {
        // Expand, or step into the subtree that is already open. On a leaf, nothing —
        // the APG's "do nothing" rather than a surprising jump.
        if (row.expandable && !isOpen) onToggle(row.id)
        else {
          const child = rows[index + 1]
          if (child && child.depth > row.depth) move(child.id)
        }
        break
      }
      case 'ArrowLeft': {
        // Collapse, or step out to the parent — the row above at a shallower depth.
        if (row.expandable && isOpen) onToggle(row.id)
        else {
          for (let i = index - 1; i >= 0; i -= 1) {
            const candidate = rows[i]
            if (candidate && candidate.depth < row.depth) {
              move(candidate.id)
              break
            }
          }
        }
        break
      }
      case 'Home': {
        const first = rows[0]
        if (first) move(first.id)
        break
      }
      case 'End': {
        const last = rows[rows.length - 1]
        if (last) move(last.id)
        break
      }
      case 'Enter': {
        // An empty-state row is a sentence, not a destination (F6, C-031c) — it is
        // `aria-disabled` below and activating it would be inventing an action for it.
        if (row.action.kind === 'empty') break
        onActivate(row, true)
        break
      }
      case ' ': {
        // Peek: do the thing, stay in the tree. On a branch it is just a toggle, which
        // is the only sensible "activation" a pure container has — and EVERY branch
        // toggles now, because every branch has something to open onto (C-031c).
        if (row.action.kind === 'empty') break
        if (row.action.kind === 'branch') {
          onToggle(row.id)
          break
        }
        onActivate(row, false)
        // A jump focuses the manuscript on its way past, so peek takes focus back on
        // the next frame — the writer keeps arrowing down the list without being
        // dropped into the page they were only glancing at.
        requestAnimationFrame(() => rowEls.current.get(row.id)?.focus())
        break
      }
      default:
        return
    }
    event.preventDefault()
  }

  // The tab stop: the focused row, or the first one before anything has been focused.
  const tabStopId = focusedId && rows.some((row) => row.id === focusedId) ? focusedId : rows[0]?.id
  const positions = siblingPositions(rows)
  const dragging = rows.find((row) => row.id === draggingId)
  const reorder = (from: TreeRow, to: TreeRow) => {
    const done = dropOn(from, to)
    if (done === 'section') onReorder(from.reorder!.id, to.reorder!.id)
    else if (done) onArrange(done)
  }

  return (
    <div className="pt-tree" role="tree" aria-label="Project">
      {rows.map((row, index) => {
        const isOpen = expanded.has(row.id)
        const locator =
          row.action.kind === 'locate-section' ||
          row.action.kind === 'restore-cut'
        // The one line an empty branch opens onto (F6, C-031c). It is a row so the
        // arrow keys and a screen reader reach it in place, and `aria-disabled` so it
        // never pretends to be a destination — the sentence it carries IS the reason a
        // greyed control owes the reader (ADR 0047 §2), so it needs no second one.
        const empty = row.action.kind === 'empty'
        const position = positions[index]
        const labelId = `${row.id}--label`
        const renamingHere =
          renaming !== undefined && (row.folder ?? (row.action.kind === 'open-document' && row.action.documentId)) === renaming.documentId

        // Reorder neighbours: the rows sharing this row's group, in tree order. Only a
        // row that declares a group participates, so nothing else can be dragged.
        const group = row.reorder?.group
        const siblings = group ? rows.filter((other) => other.reorder?.group === group) : []
        const materialId = onDragMaterial && row.action.kind === 'open-material' ? row.action.materialId : undefined
        const here = group ? siblings.findIndex((other) => other.id === row.id) : -1
        const previous = here > 0 ? siblings[here - 1] : undefined
        const next = here !== -1 ? siblings[here + 1] : undefined
        const lands = dropOn(dragging, row)
        const isOver = overId === row.id && lands !== null
        const goesIn = isOver && lands !== 'section' && 'into' in lands
        // `reorderSections` drops AFTER the target when moving down the list and BEFORE
        // it when moving up, so the indicator line matches where the row will land.
        const fromIndex = dragging ? siblings.findIndex((other) => other.id === dragging.id) : -1
        const after = isOver && fromIndex !== -1 && fromIndex < here
        const before = isOver && !after && !goesIn

        return (
          <div
            // The two of a pair are one row, whichever is open.
            key={row.pair?.[0]!.id ?? row.id}
            ref={(el) => registerRow(row.id, el)}
            role="treeitem"
            // A row being renamed holds a field, whose words a drag would carry off.
            draggable={(row.reorder !== undefined || materialId !== undefined) && !renamingHere && edits.limit === null}
            onDragStart={(event) => {
              if (materialId !== undefined) {
                setDraggingId(row.id)
                event.dataTransfer.effectAllowed = 'link'
                // A type of the studio's own, so a text field or another application takes nothing.
                event.dataTransfer.setData('application/x-katib-material', materialId)
                onDragMaterial?.({ materialId })
              }
              if (!row.reorder) return
              setDraggingId(row.id)
              event.dataTransfer.effectAllowed = 'move'
              // As text it was the section's id, and the page took it in as words.
              event.dataTransfer.setData('application/x-katib-row', row.reorder.id)
            }}
            onDragOver={(event) => {
              if (lands === null) return
              event.preventDefault()
              event.dataTransfer.dropEffect = 'move'
              setOverId(row.id)
            }}
            onDragLeave={() => setOverId((current) => (current === row.id ? null : current))}
            onDrop={(event) => {
              if (!dragging || lands === null) return
              event.preventDefault()
              reorder(dragging, row)
              clearDrag()
            }}
            onDragEnd={clearDrag}
            aria-level={row.depth + 1}
            aria-setsize={position?.size}
            aria-posinset={position?.pos}
            // Only a parent row carries `aria-expanded`; on an end node the APG says to
            // leave it off entirely rather than announce a state it does not have.
            aria-expanded={row.expandable ? isOpen : undefined}
            aria-disabled={empty || undefined}
            aria-selected={row.id === selectedId}
            // Currency is "whose view is on screen", and only a primary row can own it —
            // a locator jumps WITHIN the current view, so it never takes it. A section
            // row instead reads as the writer's LOCATION while the viewport shows it —
            // ARIA's own distinct value, so the two currencies cannot collide.
            aria-current={row.current ? 'page' : row.location ? 'location' : undefined}
            // The name lives on the inner span: some screen readers do not take a
            // treeitem's name from its inner text alone. A mark that is not there has no words.
            aria-labelledby={`${labelId} ${labelId}-unsaved ${labelId}-waits`}
            // Which SECTION this row is, when it is one — the handle the editor page's
            // one delegated right-click handler reads (N5). A data attribute rather
            // than a callback threaded down through here: the tree stays a tree and
            // learns nothing about menus, and the same attribute serves any later
            // surface that needs to know what a row stands for.
            data-tree-section-id={
              row.action.kind === 'locate-section' && row.action.documentId === undefined ? row.action.sectionId : undefined
            }
            // The same handle for a DOCUMENT row (ADR 0038), so a right-click on the
            // Script can offer what it turns into. Same posture as the line above: a data
            // attribute, so the tree still knows nothing about menus.
            data-tree-document-id={
              row.action.kind === 'open-document' ? row.action.documentId : undefined
            }
            // The same handle for a MATERIAL child row (ADR 0040 second addendum), so a
            // right-click can offer Open · Read beside the script · Remove.
            data-tree-material-id={
              row.action.kind === 'open-material' ? row.action.materialId : undefined
            }
            data-tree-folder-id={row.folder}
            // The Materials branch itself, where a file dragged in from the computer lands
            // as a material (ADR 0244 §2). The page listens for the drop; the tree only
            // says which row this is, the same posture as the handles above.
            data-materials-branch={row.addAction === 'material' || undefined}
            tabIndex={row.id === tabStopId ? 0 : -1}
            className={cn(
              'pt-row',
              row.current && 'is-current',
              row.location && 'is-location',
              row.id === selectedId && 'is-selected',
              locator && 'is-locator',
              empty && 'is-empty',
              draggingId === row.id && 'is-dragging',
              before && 'drop-before',
              after && 'drop-after',
              goesIn && 'drop-in',
            )}
            // The indent is the tree's depth made visible. A logical property, so the
            // nesting still reads inward if the chrome is ever mirrored.
            style={{ paddingInlineStart: `calc(var(--w-space-2) + ${row.depth} * var(--w-space-4))` }}
            onKeyDown={(event) => onKeyDown(event, index)}
            onFocus={() => onFocusedIdChange(row.id)}
            // Single click activates — the writing-app convention (Scrivener's binder
            // loads what you click; VS Code's `openMode` defaults to single click).
            // A branch row has nothing to open, so its click is the toggle — and that
            // is now true of EVERY branch row, not only the ones with children. It used
            // to read `&& row.expandable`, which silently ate the click on a branch with
            // nothing under it ("Shorts to cut" in a project with no short marked): a
            // real row, a real click, nothing at either end. The model now guarantees a
            // branch always has something to open onto, so the guard is gone rather than
            // patched (F6, C-031c).
            onClick={() => {
              if (row.action.kind === 'empty') return
              if (row.action.kind === 'branch') onToggle(row.id)
              else onActivate(row, true)
            }}
          >
            {/* The twisty is its own hit target: clicking it only expands, so opening a
                document and looking inside it stay two separate, undoable moves. */}
            {row.expandable ? (
              <span
                className="pt-twisty-hit"
                role="presentation"
                onClick={(event) => {
                  event.stopPropagation()
                  onToggle(row.id)
                }}
              >
                <Twisty />
              </span>
            ) : (
              <span className="pt-twisty-hit" aria-hidden="true" />
            )}

            {/* The label is CONTENT — a document title may be
                Arabic inside this LTR chrome, so it renders in a bidi isolate and
                cannot reorder the row's own punctuation or truncation. */}
            {/* An empty-state row takes the studio's one empty-state face (`.w-empty`,
                `type.css`), so the tree says "nothing here" in the same voice as the
                Timeline lanes, the Inspector cards and the beside pane. */}
            {/* ONLY the studio-authored empty-state note gets its menu-path separator
                wrapped for the accessibility tree (ADR 0147) — an ordinary row's label
                is the writer's own title, and a writer's `>` is their text, never a
                menu path. */}
            {/* The label box takes the title's own direction (ADR 0242 §6), so a long
                Arabic title is cut at its logical end and keeps its beginning; the whole
                title shows on hover when the box had to cut it (`a-section-in-the-project-
                tree.md`, Differences, element 1). */}
            {renaming && renamingHere ? (
              <DocumentNameField
                id={labelId}
                className="pt-name-input"
                name={renaming.name}
                onDone={renaming.onDone}
                onKeyAnswer={() => requestAnimationFrame(() => rowEls.current.get(row.id)?.focus())}
              />
            ) : (
              <Tooltip label={empty ? undefined : row.label} whenCut>
                {/* The box itself is the isolate: `dir="auto"` reads the first strong letter of
                    the text it holds, and skips a `<bdi>` inside it, so a nested one would leave
                    the box, and its ellipsis, left to right under an Arabic title. */}
                <span className={cn('pt-label', empty && 'w-empty')} id={labelId} {...autoDir(row.label)}>
                  {empty ? withPathSeparators(row.label) : row.label}
                </span>
              </Tooltip>
            )}

            {/* A plain count and a plain qualifier — facts, never verdicts (ADR 0004). */}
            {row.note && <span className="w-meta pt-note">{row.note}</span>}
            {/* Where the document stands in the job, in WORDS (ADR 0231) — it wears the
                qualifier's own face because it is one, and no colour carries any of it
                (WCAG 1.4.1, `PackagingView.tsx`'s rule for its findings). Unlike the
                qualifier it never gives way to the title: the 2026-09-12 walk read
                "Untitled Messa… In the…" at the dock's real width, a word cut to nothing
                beside a title the writer already knows. The title truncates instead. */}
            {row.standing && <span className={cn('w-meta pt-note', !row.unsaved && 'pt-standing')}>{row.standing}</span>}
            {/* A page whose words wait for Save, in a word beside its name as macOS says "Edited",
                and part of the row's own name to a screen reader. It is the one read whole, and it
                stands at the row's end, as Visual Studio Code's marks do, where no count is. */}
            {row.unsaved && (
              <span className={cn('w-meta', row.count === undefined ? 'pt-count' : 'pt-note pt-standing')} id={`${labelId}-unsaved`}>
                Unsaved
              </span>
            )}
            {row.waits && <span className="pt-waits" id={`${labelId}-waits`} role="img" aria-label="In Catch up" />}
            {row.count !== undefined && <span className="w-meta pt-count">{row.count}</span>}

            {/* Drag is mouse-only, so a reorderable row also carries a quiet
                keyboard-operable Move-up / Move-down pair (WCAG 2.1.1) — the same pair
                the binder shipped with. */}
            {row.reorder && (previous || next) && (
              <span className="pt-move">
                <button
                  type="button"
                  className="pt-move-btn"
                  aria-label={`Move ${row.label} up`}
                  {...edits.press((event) => {
                    event.stopPropagation()
                    if (previous) reorder(row, previous)
                  }, !previous)}
                >
                  <ChevronUpIcon />
                </button>
                <button
                  type="button"
                  className="pt-move-btn"
                  aria-label={`Move ${row.label} down`}
                  {...edits.press((event) => {
                    event.stopPropagation()
                    if (next) reorder(row, next)
                  }, !next)}
                >
                  <ChevronDownIcon />
                </button>
              </span>
            )}

            {/* The page in each language, and which is open: the row itself opens the one it names.
                Last in the row, so that neither moves when the Move pair shows. */}
            {row.pair && (
              <span className="pt-pair">
                {row.pair.map((page) => (
                  <button
                    key={page.id}
                    type="button"
                    className="pt-pair__page"
                    aria-label={page.in === 'ar' ? 'Arabic' : 'English'}
                    aria-pressed={page.open}
                    data-tree-document-id={page.id}
                    onClick={(event) => {
                      event.stopPropagation()
                      onActivate({ ...row, action: { kind: 'open-document', documentId: page.id } }, true)
                    }}
                  >
                    {page.in.toUpperCase()}
                  </button>
                ))}
              </span>
            )}

            {/* The row's own "+" (ADR 0040 second addendum) — quiet until hovered or
                focused, the same hover-reveal shape the reorder pair above already
                uses, so it stays keyboard-reachable (WCAG 2.1.1) without competing with
                the row's own label for permanent width. It opens the ways in (ADR 0244
                §2), the APG menu button's shape. `stopPropagation` keeps a click here
                from also firing the row's own primary action. */}
            {row.addAction === 'material' && (
              <span className={cn('pt-add', addMaterialMenu.at !== null && 'is-open')}>
                <button
                  ref={addMaterialMenu.buttonRef}
                  type="button"
                  className="pt-add-btn"
                  data-add-material
                  aria-label="Add material"
                  aria-haspopup="menu"
                  aria-expanded={addMaterialMenu.at !== null}
                  onMouseDown={addMaterialMenu.onKebabMouseDown}
                  {...edits.press((event) => {
                    event.stopPropagation()
                    addMaterialMenu.onKebabClick()
                  })}
                >
                  <PlusIcon />
                </button>
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
