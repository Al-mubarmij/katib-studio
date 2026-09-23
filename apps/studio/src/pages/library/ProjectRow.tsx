import { useRef, useState, type RefObject } from 'react'
import { Bidi, cn } from '@katib/ui'
import { DownloadIcon, MoreIcon, PeopleIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
// The studio's ONE popover-menu implementation (ADR 0046) — reused, never re-rolled.
// It still LIVES under pages/editor (its types and stylesheet are entangled with the
// menu bar's); a same-layer import is within ADR 0002's enforced law (layers import
// only downward), and promoting the menu machinery into shared/ the way
// useInlineRename moved is named in ADR 0138 as the follow-up if a third page needs it.
import { ContextMenu } from '@/pages/editor/ContextMenu'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { relativeTime } from './library-format'
import { projectCountLabel, type ProjectRowModel, type SharedListing } from './projectsView'
import { useInlineRename } from '@/shared/useInlineRename'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { formatShortcut } from '@/shared/shortcutLabel'

/**
 * The rename key, spelled once and read by BOTH the control that answers it and the menu
 * row that advertises it — through the studio's ONE shortcut formatter (F5), so the two
 * spellings cannot drift. A bare function key comes back unchanged on either platform,
 * which is the honest outcome here: VS Code's mac alternative for this same act is Enter,
 * and Enter on this card already activates the heading button that opens the project (the
 * head comment's precedent), so F2 carries both platforms.
 */
const RENAME_SHORTCUT = formatShortcut('F2')

interface ProjectRowProps {
  row: ProjectRowModel
  /**
   * Why this project cannot be deleted, or null when it can be.
   *
   * It was `canDelete: boolean`, and the button simply VANISHED when it was false —
   * against ADR 0047's law that a control which does not apply is greyed and says why,
   * never hidden. The rule survives the move into the ⋯ menu: the Delete row stays in
   * the menu, greyed (`aria-disabled`), carrying this sentence as its `title`.
   *
   * A sentence rather than a flag, because there used to be three genuinely different
   * reasons. Since ADR 0141 there is ONE — the fallback project, which can never go.
   * The other two (live documents, documents in Trash) described a studio in which
   * deleting a project was permanent; Delete now moves the project to Trash with its
   * work, so a project holding anything is deletable and this row is live for it. The
   * sentence shape stays: a second reason is a data change here, not a rewrite.
   */
  deleteBlockedReason: string | null
  /** Open for editing the moment it appears (a project the writer just made). */
  autoRename?: boolean
  /** Go INSIDE the project and land on its first document (ADR 0023). */
  onOpen: () => void
  onRename: (title: string) => void
  onDelete: () => void
  onExport: () => void
  /** Shared on the server (S-5): the card carries the shared mark. */
  shared?: boolean
  /** The owner's name, when someone else owns it (S-5); `null` for the writer's own. */
  ownerName?: string | null
}

/**
 * THE SHARED MARK (S-5) — the people glyph Google Drive puts on a shared file, named on hover
 * and, for a screen reader, in words; a plain mark, never a colour or a badge (ADR 0004).
 */
function SharedMark() {
  return (
    <Tooltip label="Shared">
      <span className="project-shared">
        <PeopleIcon size={14} />
        <span className="w-visually-hidden">Shared</span>
      </span>
    </Tooltip>
  )
}

/** Who owns a project shared with the writer, in the card's line of facts. */
function OwnedBy({ name }: { name: string }) {
  return (
    <span className="project-owner">
      Owned by <Bidi>{name}</Bidi>
    </span>
  )
}

/** Why a card for a project that is only on the server does not open yet (S-6 opens it). */
const SERVER_ONLY_WHY = 'Shared projects on the server do not open here yet.'

/**
 * A PROJECT SHARED WITH THE WRITER THAT IS NOT ON THIS MACHINE (S-5): the server's own listing
 * as a card of the same shape — its name, the shared mark, its owner when that is someone
 * else, and when it last changed. Its heading control stays in place, greyed with its reason
 * (the house rule, ADR 0047), until S-6 opens a shared project through the server; it has no
 * ⋯ menu, because nothing on this machine can be renamed, downloaded or deleted.
 */
export function SharedProjectRow({ listing, ownerName }: { listing: SharedListing; ownerName: string | null }) {
  return (
    <li className="project-card">
      <div className="project-card__head">
        <h2 className="w-subject project-name">
          <Tooltip label={SERVER_ONLY_WHY}>
            <button type="button" className="project-open" aria-label={`Open ${listing.name}`} aria-disabled="true">
              <Bidi>{listing.name}</Bidi>
            </button>
          </Tooltip>
        </h2>
      </div>
      <span className="w-meta project-meta">
        <SharedMark />
        {ownerName !== null && <OwnedBy name={ownerName} />}
        <span className="sep" aria-hidden="true">
          ·
        </span>
        <span className="project-updated">{relativeTime(new Date(listing.updatedAt).toISOString())}</span>
      </span>
    </li>
  )
}

/**
 * ONE PROJECT ON THE FRONT DOOR (ADR 0049 §3, re-formed as a CARD by ADR 0138) — its
 * name, what kind of production it is, how much is in it, when it was last worked on,
 * and a ⋯ menu holding what you can do to it.
 *
 * The owner's 2026-08-27 ruling: cards, opened by pressing anywhere, with the
 * per-project acts behind a standard ⋯ menu. The FORM is transcribed, not composed
 * (`research/startup-and-project-models.md`, 2026-08-27 G10 section):
 *
 *  · TEXT-ONLY CARD — Craft's own answer for a writing tool with no rendered visual:
 *    the same facts the old row carried (title, type label, count, last-worked time),
 *    in a bounded card, with NO image slot (a script has no honest thumbnail, and the
 *    studio never invents a visual — ADR 0025 + the owner's standing rule).
 *  · PRESS ANYWHERE OPENS — Heydon Pickering's Inclusive Components "Cards" pattern,
 *    followed exactly: the real control is a button on the card's HEADING, carrying
 *    the unique accessible name ("Open ⟨title⟩", the old Open button's own name); a
 *    stretched `::after` on that button makes the whole card pointer-clickable
 *    without adding a tab stop or widening the name; the nested ⋯ button sits
 *    `position: relative` above the stretch so it keeps its own clicks. There is no
 *    separate Open button any more — the heading IS the way in.
 *  · THE ⋯ MENU — `MoreIcon` + `ContextMenu`, the studio's ONE kebab-and-popover pair
 *    (ADR 0136/0046 — never a second menu implementation), holding Rename… /
 *    Download a copy (.ktb)… / ⎯ / Delete… — Material 3's card-overflow rule plus the
 *    house destructive-last-fenced rule. Download keeps ADR 0134's exact words as a
 *    menu ROW (the surface type Excalidraw's precedent was actually checked on) with
 *    Lucide's download glyph as decorative reinforcement.
 *
 * RENAMING is the ⋯ menu's Rename… row, or F2 while the card's own control has focus;
 * then type, Enter to keep it, Escape to put it back. It is NOT a double-click on the
 * name, and the reason is this card's own opening rule: one press anywhere opens the
 * project, so the first click of any double-click has already navigated away and the
 * second lands on nothing. The card carried an `onDoubleClick` beside its `onClick`
 * from ADR 0138 until ADR 0204, with a comment claiming the gesture worked; it never
 * could.
 *
 * Precedent: `research/rename-on-a-single-click-opens-surface.md` — VS Code's file
 * Explorer at tag 1.108.0, the same kind of surface (`workbench.list.openMode` defaults
 * to `'singleClick'`, so one press opens), binds rename to F2 and to a context-menu row
 * spelled "Rename...", and never to a click gesture — double-click on that list already
 * means something else there (open PINNED). The studio's other two double-click renames
 * (`ProjectBar.tsx:205`, `MaterialReader.tsx:976`) sit on a plain span that does nothing
 * else on a single click, which is why those work and this one could not: the real house
 * rule is that a double-click renames a name that has no other job.
 *
 * Deleting
 * still takes two clicks, never one and never a modal: the menu's Delete… row swaps
 * the card's own corner to "Delete “X”? [Delete] [Cancel]" (C-026, `useInlineConfirm`
 * — the same hook, its new host). Since ADR 0141 that Delete moves the project to
 * Trash with the work inside it, so the confirm's second click is reversible — from
 * the notice's own Undo, and permanently from the Trash page.
 */
export function ProjectRow({
  row,
  deleteBlockedReason,
  autoRename = false,
  onOpen,
  onRename,
  onDelete,
  onExport,
  shared = false,
  ownerName = null,
}: ProjectRowProps) {
  const { project, typeLabel, documentCount, lastWorkedAt } = row
  const rename = useInlineRename(project.title, onRename, autoRename)
  const del = useInlineConfirm(onDelete)

  // The ⋯ menu is anchored to its trigger the way the toolbar's overflow is
  // (FormattingToolbar.tsx, ADR 0136): measured from the button's rect, start-edge
  // aligned for the UI direction, and latched against the close-then-reopen race —
  // clicking the trigger while its menu is open must CLOSE it (the document mousedown
  // already did), not reopen it on the click that follows.
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const suppressReopenRef = useRef(false)

  const menuItems: MenuBarItem[] = [
    {
      kind: 'action',
      id: 'project-rename',
      // The registry's own word for the same act (`file.rename`, "Rename…") — the
      // ellipsis because the row opens the name field first (the house ellipsis rule).
      // The key is printed here because this menu is where a writer LOOKS for the act,
      // and a shortcut nobody can see is a shortcut nobody uses (VS Code puts the same
      // F2 on the same Explorer-context row — see the head comment's precedent).
      label: 'Rename…',
      shortcut: RENAME_SHORTCUT,
      run: rename.start,
    },
    {
      kind: 'action',
      id: 'project-export',
      // ADR 0134's exact label, unchanged — this pass changes the row's FORM, not its
      // word. The glyph is decorative reinforcement inside the row (icon-systems.md,
      // G10): a menu row keeps its text.
      label: 'Download a copy (.ktb)…',
      icon: <DownloadIcon size={15} />,
      run: onExport,
    },
    { kind: 'separator', id: 'project-menu-sep' },
    {
      kind: 'action',
      id: 'project-delete',
      // "…" because a confirm step comes first (unlike document Delete, which is
      // undoable and correctly takes none — commands.ts's own recorded rule).
      label: 'Delete…',
      disabled: deleteBlockedReason !== null,
      disabledReason: deleteBlockedReason ?? undefined,
      run: del.request,
    },
  ]

  return (
    <li className={cn('project-card', rename.isEditing && 'project-card--editing')}>
      <div className="project-card__head">
        {rename.isEditing ? (
          <input
            ref={rename.inputRef}
            className="w-subject project-name-input"
            dir="auto"
            value={rename.draft}
            onChange={(event) => rename.setDraft(event.target.value)}
            onKeyDown={rename.onKeyDown}
            onBlur={rename.commit}
            aria-label="Project name"
          />
        ) : (
          <h2 className="w-subject project-name">
            {/* The one real "open" control, on the heading (Inclusive Components) —
                Tab lands here, the name is unique, and the stretched ::after makes the
                whole card its pointer target. It carries F2 because it is the card's
                one tab stop, so the keyboard reaches rename without opening the project
                to find it; a second CLICK gesture cannot live here at all (head
                comment). `aria-keyshortcuts` says so to a screen reader, the way the
                menu's own rows do. */}
            <button
              type="button"
              className="project-open"
              aria-label={`Open ${project.title}`}
              aria-keyshortcuts={RENAME_SHORTCUT}
              onClick={onOpen}
              onKeyDown={(event) => {
                if (event.key !== 'F2') return
                event.preventDefault()
                rename.start()
              }}
            >
              <Bidi>{project.title}</Bidi>
            </button>
          </h2>
        )}

        {del.isConfirming ? (
          <div
            className="project-actions project-actions--confirm"
            ref={del.ref as RefObject<HTMLDivElement>}
          >
            <span className="w-meta project-confirm-text">
              Delete <Bidi>{project.title}</Bidi>?
            </span>
            <button type="button" className="icon-btn icon-btn--danger" onClick={del.confirm}>
              Delete
            </button>
            <button type="button" className="icon-btn" onClick={del.cancel}>
              Cancel
            </button>
          </div>
        ) : (
          <div className="project-actions">
            <Tooltip label="More actions">
              <button
                type="button"
                className="icon-btn"
                ref={menuButtonRef}
                aria-label={`More actions for ${project.title}`}
                aria-haspopup="menu"
                aria-expanded={menuAt !== null}
                onMouseDown={() => {
                  if (menuAt !== null) suppressReopenRef.current = true
                }}
                onClick={() => {
                  if (suppressReopenRef.current) {
                    suppressReopenRef.current = false
                    return
                  }
                  const rect = menuButtonRef.current?.getBoundingClientRect()
                  if (!rect) return
                  const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
                  setMenuAt({ x: rtl ? rect.right : rect.left, y: rect.bottom + 4 })
                }}
              >
                <MoreIcon size={15} />
              </button>
            </Tooltip>
          </div>
        )}
      </div>

      {/* The facts a chooser card carries, in plain words: what kind of production
          this is, how much is in it, and — ONLY IF IT HOLDS ANYTHING — when it was
          last worked on. The type label is the pack's own (ADR 0002).

          THE TIME IS OMITTED FOR AN EMPTY PROJECT, and that is the honesty rule this
          module's own comment sets, applied to the one case it had missed.
          `lastWorkedAt` is the newest of the project's DOCUMENTS precisely because the
          project record's own `updatedAt` is stamped by renames and never by writing.
          With no documents there is nothing to read it from, so the card fell back to
          exactly the field the comment forbids — and it showed: emptying a project made
          its time jump BACKWARDS, from this morning's writing to whenever the record
          was last touched. There is no true answer to "last worked on" for a project
          nobody has written in, so the card does not invent one. "No documents" beside
          it already says the whole state. The model keeps the fallback because it is
          still needed as a SORT KEY. */}
      <span className="w-meta project-meta">
        <span className="w-stamp w-stamp--accent tag">{typeLabel}</span>
        {shared && <SharedMark />}
        {ownerName !== null && <OwnedBy name={ownerName} />}
        <span className="project-count">{projectCountLabel(documentCount)}</span>
        {documentCount > 0 && (
          <>
            <span className="sep" aria-hidden="true">
              ·
            </span>
            <span className="project-updated">{relativeTime(lastWorkedAt)}</span>
          </>
        )}
      </span>

      {/* The ⋯ popup is ContextMenu ITSELF — never a second menu implementation
          (ADR 0046). A fresh opening is a fresh menu (the toolbar's own keying rule),
          and the rows are rebuilt on every render while open, so the Delete row's
          greyed state stays live. */}
      {menuAt && (
        <ContextMenu
          key={`project-menu-${menuAt.x}-${menuAt.y}`}
          label="Project"
          items={menuItems}
          x={menuAt.x}
          y={menuAt.y}
          onClose={() => setMenuAt(null)}
        />
      )}
    </li>
  )
}
