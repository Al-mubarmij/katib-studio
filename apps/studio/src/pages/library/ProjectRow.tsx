import { useCallback, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Bidi, cn, autoDir } from '@katib/ui'
import { DownloadIcon, MoreIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
// The studio's ONE popover-menu implementation (ADR 0046) — reused, never re-rolled.
// It still LIVES under pages/editor (its types and stylesheet are entangled with the
// menu bar's); a same-layer import is within ADR 0002's enforced law (layers import
// only downward), and promoting the menu machinery into shared/ the way
// useInlineRename moved is named in ADR 0138 as the follow-up if a third page needs it.
import { ContextMenu } from '@/pages/editor/ContextMenu'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { relativeTime } from './library-format'
import { cardFacts, type CardFact, type ProjectRowModel } from './projectsView'
import { useInlineRename } from '@/shared/useInlineRename'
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

export interface ProjectRowProps {
  row: ProjectRowModel
  /**
   * Why this project cannot be moved to the Trash, or null when it can be.
   *
   * It was `canDelete: boolean`, and the button simply VANISHED when it was false —
   * against ADR 0047's law that a control which does not apply is greyed and says why,
   * never hidden. The rule survives the move into the ⋯ menu: the Move to trash row stays
   * in the menu, greyed (`aria-disabled`), carrying this sentence as its reason.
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
  /** Move to trash, at once, with the notice's Undo (the library journey's row 6). */
  onDelete: () => void
  /** A copy beside it, with its documents (the library journey's row 5). */
  onDuplicate: () => void
  onExport: () => void
}

/**
 * A CARD'S LINE OF PLAIN FACTS (`cardFacts`), drawn the same on every card of the desk: the
 * writer's own and those on the account (ACCT-3). The type on its stamp, then each fact in
 * plain words after a dot that belongs to it. A fact that wraps to a new line leaves its dot
 * behind, clipped (`library.css`): no line ends or starts on a dot, and no fact breaks in two.
 */
export function ProjectFacts({ facts }: { facts: readonly CardFact[] }) {
  return (
    <span className="project-facts-clip">
      <span className="w-meta project-meta">
        {facts.map((fact) => {
          switch (fact.kind) {
            case 'type':
              return (
                <span key="type" className="w-stamp w-stamp--accent tag">
                  {fact.text}
                </span>
              )
            case 'owner':
              return (
                <span key="owner" className="project-fact project-owner">
                  <Bidi>{fact.text}</Bidi>
                </span>
              )
            case 'count':
              return (
                <span key="count" className="project-fact project-count">
                  {fact.text}
                </span>
              )
            case 'time':
              return (
                <span key="time" className="project-fact project-updated">
                  {relativeTime(fact.at)}
                </span>
              )
          }
        })}
      </span>
    </span>
  )
}

/** What a card's owner can ask of its menu: to open at a point (a right click, S-12). */
export interface CardMenuHandle {
  openAt: (x: number, y: number) => void
}

/**
 * A CARD'S ⋯ MENU — `MoreIcon` + `ContextMenu`, the studio's ONE kebab-and-popover pair
 * (ADR 0136/0046), shared by the writer's own cards and the shared projects' cards
 * (`SharedProjectCard.tsx`, S-12), which also open it at a right click (`openAt`).
 *
 * The ⋯ menu is anchored to its trigger the way the toolbar's overflow is
 * (FormattingToolbar.tsx, ADR 0136): measured from the button's rect, start-edge
 * aligned for the UI direction, and latched against the close-then-reopen race —
 * clicking the trigger while its menu is open must CLOSE it (the document mousedown
 * already did), not reopen it on the click that follows.
 *
 * The popup is ContextMenu ITSELF — never a second menu implementation (ADR 0046). A fresh
 * opening is a fresh menu (the toolbar's own keying rule), and the rows are rebuilt on every
 * render while open, so a greyed row's state stays live.
 */
export function CardMenu({ title, items, ref }: { title: string; items: MenuBarItem[]; ref?: Ref<CardMenuHandle> }) {
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const suppressReopenRef = useRef(false)
  useImperativeHandle(ref, () => ({ openAt: (x, y) => setMenuAt({ x, y }) }), [])
  return (
    <>
      <Tooltip label="More actions">
        <button
          type="button"
          className="icon-btn"
          ref={menuButtonRef}
          aria-label={`More actions for ${title}`}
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
      {menuAt && (
        <ContextMenu
          key={`project-menu-${menuAt.x}-${menuAt.y}`}
          label="Project"
          items={items}
          x={menuAt.x}
          y={menuAt.y}
          onClose={() => setMenuAt(null)}
        />
      )}
    </>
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
 *    (ADR 0136/0046 — never a second menu implementation), holding Rename… / Duplicate /
 *    Download a copy (.ktb)… / ⎯ / Move to trash — Material 3's card-overflow rule plus
 *    the house destructive-last-fenced rule, with the library journey's rows 5 and 6
 *    (`reference/patterns/journeys/the-library.md`; ADR 0247 point 4, the same rows at
 *    every width). Download keeps ADR 0134's exact words as a menu ROW (the surface type
 *    Excalidraw's precedent was actually checked on) with Lucide's download glyph as
 *    decorative reinforcement.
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
 * MOVE TO TRASH acts at once, with no confirm: since ADR 0141 it moves the project to the
 * Trash with the work inside it, and the notice it raises offers Undo, so the act is
 * reversible where it happens (the library journey's row 6: Notion and Drive do not
 * confirm, and the studio's own document delete does not). Only Delete forever, in the
 * Trash, keeps its confirm. DUPLICATE makes a copy beside it (row 5), through the provider.
 */
export function ProjectRow({
  row,
  deleteBlockedReason,
  autoRename = false,
  onOpen,
  onRename,
  onDelete,
  onDuplicate,
  onExport,
}: ProjectRowProps) {
  const { project, typeLabel, documentCount, lastWorkedAt } = row
  const rename = useInlineRename(project.title, onRename, autoRename)
  // A finger held on the card opens the card's own menu where it is (ADR 0247 point 9;
  // `a-long-press-menu-on-a-row.md`): a tablet's touch, never a mouse, which keeps its ⋯. The
  // hold's code is fetched only on a device with a touch screen, so a desk never loads it.
  const cardMenu = useRef<CardMenuHandle>(null)
  const held = useCallback((element: HTMLButtonElement | null) => {
    if (!element || !window.matchMedia?.('(any-pointer: coarse)').matches) return
    const attached = import('@/shared/phone/useLongPress').then((module) =>
      module.attachLongPress(element, ({ x, y }) => cardMenu.current?.openAt(x, y)),
    )
    return () => void attached.then((detach) => detach())
  }, [])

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
    { kind: 'action', id: 'project-duplicate', label: 'Duplicate', run: onDuplicate },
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
    // No "…": the act runs at once and its notice carries Undo (the head comment).
    {
      kind: 'action',
      id: 'project-trash',
      label: 'Move to trash',
      disabled: deleteBlockedReason !== null,
      disabledReason: deleteBlockedReason ?? undefined,
      run: onDelete,
    },
  ]

  return (
    <li className={cn('project-card', rename.isEditing && 'project-card--editing')}>
      <div className="project-card__head">
        {rename.isEditing ? (
          <input
            ref={rename.inputRef}
            className="w-subject project-name-input"
            {...autoDir(rename.draft)}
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
              ref={held}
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

        <div className="project-actions">
          <CardMenu ref={cardMenu} title={project.title} items={menuItems} />
        </div>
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
      <ProjectFacts facts={cardFacts({ typeLabel, documentCount, at: documentCount > 0 ? lastWorkedAt : null })} />

    </li>
  )
}
