/**
 * THE EDITOR'S SCREENS UNDER 840 (ADR 0247 points 1, 2, 3, 7 and 8): the top bar each screen
 * wears, the sheet a panel rises in, and Word count with its counter. Fetched only where they are
 * drawn, at a phone's or a tablet's width (ADR 0129's budget); the desk never loads them.
 *
 * THE TOP BAR. On a phone the project's own screen shows its title, Back to the Library, the
 * project's More and Hand off, its primary act, last (Part 5); a document's screen shows what the page holds, Back to the project, and
 * the document's own buttons: Undo, the undo arrow Notes, Pages and Google Docs put there (a
 * held Undo offers Redo, as Pages does), Save while there is something to save by hand, Show
 * properties and More. On a tablet the one screen of
 * sidebar and page adds the sidebar button at the leading end. Every button is one of the
 * registry's rows (`app/phoneMenus.ts`), in its words and with its reason when dimmed.
 *
 * THE PANEL SHEET. The Inspector and the Shelf rise over the page as nonmodal sheets, medium
 * height first, dragged taller by the grabber; the page above stays live (ADR 0003). The
 * panel inside is the desk's own, less the header and divider its sheet replaces
 * (`editorScreens.css`).
 *
 * THE PROJECT'S OWN SCREEN (Part 5): its rows in groups, a list a row holds pushed as a screen
 * of its own, the open document's row lifting with its menu on a held press, and "Add".
 *
 * Precedent: `reference/patterns/the-navigation-stack.md`, `the-overflow-menu.md` and
 * `reference/patterns/a-document-menu-in-the-title.md` for the bar and its title as a field;
 * `a-sheet-and-its-heights.md` for the panel sheets; `the-tablet-sidebar-and-split-layouts.md`
 * for the sidebar button; `reference/patterns/a-status-readout.md` for Word count and the
 * counter; `reference/patterns/rows-and-lists-on-a-phone.md` for the project's screen,
 * `reference/patterns/a-long-press-menu-on-a-row.md` for a document row's menu and
 * `reference/patterns/a-create-button-and-its-menu.md` for Add; `reference/patterns/folders-in-the-project-tree.md`
 * for its folders and a page's two languages.
 */
import { lazy, Suspense, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import {
  chromeCount,
  clockTempos,
  countWords,
  formatLengthFigure,
  plansLengths,
  formatMinutes,
  isSpokenSurface,
  runtimeMinutesForText,
  runtimeTargetOf,
  spokenWpm,
  statesAPace,
  targetReadout,
  type LengthUnit,
} from '@katib/core'
import { cn, Bidi } from '@katib/ui'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useStudio } from '@/features/session/StudioProvider'
import { ContextMenu, type ScreenBarActs } from '@/pages/editor/ContextMenu'
import type { MenuBarAction, MenuBarItem } from '@/pages/editor/MenuBar'
import { isTypeView, type TreeRow } from '@/pages/editor/projectTreeModel'
import type { PhoneProjectScreen } from './projectScreenModel'
export { buildPhoneProjectScreen } from './projectScreenModel'
import { ask, type Asked } from '@/pages/editor/folders/asked'
import { useType } from '@/pages/editor/typeParts'
import { RUNTIME_TARGET_LABEL } from '@/pages/editor/RuntimeTargetPointer'
import { HANDOFF_LABEL } from '@/shared/commandFacts'
import { FolderIcon, PanelLeftIcon, PanelRightIcon } from '@/shared/icons'
import type { LiveSaveState } from '@/shared/persistence/studioStorage'
import { RedoIcon, UndoIcon } from '@/shared/phone/icons'
import { takeLanding, useHistoryLayer } from '@/shared/phone/historyStack'
import { Facts, ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { Sheet, type SheetHeight } from '@/shared/phone/Sheet'
import { WordCountSheet, WordCounter, type WordCountRow } from '@/shared/phone/StatusReadout'
import { useWordCounterChoice } from '@/shared/phone/wordCounterChoice'
import { useCaretAboveKeyboard, useVisualViewportFrame } from '@/shared/phone/visualViewportFrame'
import { useArrangement } from '@/shared/useCompactShell'
import { TopBar, type TopBarBack, type TopBarPrimary } from '@/shared/phone/TopBar'
import { useLongPress } from '@/shared/phone/useLongPress'
import { Tooltip } from '@/shared/Tooltip'
import { CreateButton } from './CreateButton'
import { ADD_MATERIAL_ROW, LOCAL_ACTS, type LocalActs } from './localActs'
import { MoreButton, type MenuRows } from './MoreButton'
import './editorScreens.css'

/** The Cuts tray (§7.17), fetched the first time its row is tapped. */
const Cuts = lazy(() => import('./historyAndCuts').then((m) => ({ default: m.PhoneCuts })))

export interface EditorTopBarProps {
  /** The screen's name: the project's on its own screen, else what the page shows. */
  title: string
  back: TopBarBack
  /** The tablet's sidebar button: whether the sidebar shows, and its toggle. */
  navigator?: { shown: boolean; onToggle: () => void }
  /** A document screen's buttons, the registry's own rows; absent on the project's screen. */
  acts?: ScreenBarActs | null
  /** Whether the Inspector's sheet is up. */
  propertiesOpen?: boolean
  /** The screen's More. */
  more?: MenuRows
  /**
   * The document's name being typed in the title's place: the More's Rename… turns the title
   * into a field holding the name, the keyboard up; Done or Return keeps it
   * (`a-document-menu-in-the-title.md`, row 2). The page gives the field
   * (`DocumentNameField`), the one the desk's bar and the Navigator's row use.
   */
  titleField?: ReactNode
  /** The screen's one primary act, last: the project's "Hand off" (Part 5). */
  primary?: TopBarPrimary
  /** The bar's second line, the screen's state words, only while there are any. */
  subtitle?: string
  /** A tablet's bar with room: Redo as its own button after Undo (Docs and Word on iPad show
   *  both). Without the room Redo is More's first row and the held press on Undo. */
  redoButton?: boolean
  /** A tablet's Word count: More's row, and View's Show Word Count (Pages' own toggle). */
  onWordCount?: () => void
  /** A tablet's More, built with the bar's own rows. */
  moreWith?: (locals: LocalActs) => MenuBarItem[]
}

export interface ProjectTopBarProps {
  /** The project's name. */
  title: string
  /** The project's state words ("View only", "Offline", "Unsaved changes"), while any. */
  subtitle?: string
  back: TopBarBack
  /** The project's name as a field, while its More's Rename… is under way. */
  titleField?: ReactNode
  /** Hand off: why it cannot run (the type has no hand-off), or null; and its act, which
   *  opens the hand-off's page. */
  /** None where the project ends with its writer. */
  handOff?: { reason: string | null; run: () => void }
  /** Rename…: why it cannot run (a role's limit), or null; and its start. */
  rename: { reason: string | null; start: () => void }
  /** A writer's own project's Move to trash. Absent for a shared project, whose owner has
   *  the registry's row. */
  trash?: { run: () => void }
  /** The project's More, built with this screen's own rows. */
  more?: (locals: LocalActs) => MenuBarItem[]
}

/**
 * THE PROJECT'S BAR (Part 5, mock 09): its name, Back to the Library, its More, and "Hand off",
 * its primary act, last. Where the type has no hand-off, Hand off is dimmed with its reason,
 * and that reason is the More's first row. The More's own rows: Rename…, which turns the title
 * into a field, and a writer's own project's Move to trash.
 */
/** The project's own rows in its More: Hand off's reason while it cannot run, Rename…, and a
 *  writer's own project's Move to trash. */
function projectLocals({
  handOff,
  rename,
  trash,
}: Pick<ProjectTopBarProps, 'rename' | 'trash'> & { handOff?: ProjectTopBarProps['handOff'] }): MenuBarAction[] {
  const rows: MenuBarAction[] = []
  if (handOff && handOff.reason !== null)
    rows.push({ kind: 'action', id: LOCAL_ACTS.handOff, label: HANDOFF_LABEL, disabled: true, disabledReason: handOff.reason, run: () => undefined })
  rows.push({
    kind: 'action',
    id: LOCAL_ACTS.rename,
    label: 'Rename…',
    disabled: rename.reason !== null || undefined,
    disabledReason: rename.reason ?? undefined,
    run: rename.start,
  })
  if (trash)
    rows.push({
      kind: 'action',
      id: LOCAL_ACTS.trash,
      label: 'Move to trash',
      run: trash.run,
    })
  return rows
}

export type SidebarHeadProps = Pick<ProjectTopBarProps, 'title' | 'titleField' | 'rename' | 'trash' | 'more'>

/**
 * THE HEAD OF A TABLET'S SIDEBAR (the tablet design's Part 4.3): the project's name and the
 * project's More, since a tablet has no project bar. Files on iPad: "the More button at the
 * top of the sidebar". The rows are the phone's project table; Hand off is the top bar's act.
 */
export function SidebarHead({ title, titleField, rename, trash, more }: SidebarHeadProps) {
  return (
    <header className="tablet-sidebar-head">
      {titleField ?? (
        <h2 className="tablet-sidebar-head__title">
          <Bidi>{title}</Bidi>
        </h2>
      )}
      {more ? <MoreButton items={() => more(projectLocals({ rename, trash }))} menuLabel="Project" /> : null}
    </header>
  )
}

export function ProjectTopBar({ title, subtitle, back, titleField, handOff, rename, trash, more }: ProjectTopBarProps) {
  const locals = () => projectLocals({ handOff, rename, trash })
  return (
    <EditorTopBar
      title={title}
      subtitle={subtitle}
      back={back}
      titleField={titleField}
      more={more ? () => more(locals()) : undefined}
      primary={handOff && { label: HANDOFF_LABEL, onPress: handOff.run, disabled: handOff.reason !== null, reason: handOff.reason ?? undefined }}
    />
  )
}

/** A row's act, run only while the registry says it can. */
const press = (row: MenuBarAction) => () => {
  if (!row.disabled) row.run()
}

/**
 * Undo, the undo arrow named "Undo", and on a held press its menu with Redo (Pages: "Touch and
 * hold [the Undo button], then tap Redo."), the row wearing the redo arrow.
 */
export function UndoButton({ undo, redo }: { undo: MenuBarAction; redo: MenuBarAction }) {
  const [heldAt, setHeldAt] = useState<{ x: number; y: number } | null>(null)
  const held = useLongPress((point) => setHeldAt(point))
  return (
    <>
      <Tooltip label={undo.disabled ? (undo.disabledReason ?? undo.label) : undo.label}>
        <button
          ref={held}
          type="button"
          className="phone-bar__act"
          aria-label={undo.label}
          aria-disabled={undo.disabled || undefined}
          onClick={press(undo)}
        >
          <UndoIcon />
        </button>
      </Tooltip>
      {heldAt ? (
        <ContextMenu
          label={undo.label}
          items={[{ ...redo, icon: <RedoIcon /> }]}
          x={heldAt.x}
          y={heldAt.y}
          opensAtPointer
          onClose={() => setHeldAt(null)}
        />
      ) : null}
    </>
  )
}

/**
 * A tablet's More, with the bar's own rows: Redo while the bar has no room for its button,
 * Word count, and Show Word Count, ticked while the counter shows (the phone's rows, its
 * words; the tablet design's Part 4.6).
 */
function TabletMore({
  redo,
  onWordCount,
  more,
}: {
  redo: MenuBarAction | null
  onWordCount?: () => void
  more: (locals: LocalActs) => MenuBarItem[]
}) {
  const [counter, setCounter] = useWordCounterChoice()
  const rows = (): MenuBarAction[] => [
    ...(redo ? [{ ...redo, id: LOCAL_ACTS.redo }] : []),
    ...(onWordCount
      ? ([
          { kind: 'action', id: LOCAL_ACTS.wordCount, label: 'Word count', run: onWordCount },
          {
            kind: 'action',
            id: LOCAL_ACTS.showWordCount,
            label: 'Show Word Count',
            checked: counter.shown,
            run: () => setCounter({ ...counter, shown: !counter.shown }),
          },
        ] satisfies MenuBarAction[])
      : []),
  ]
  return <MoreButton items={() => more(rows())} />
}

export function EditorTopBar({
  title,
  back,
  navigator,
  acts,
  propertiesOpen = false,
  more,
  titleField,
  primary,
  subtitle,
  redoButton = false,
  onWordCount,
  moreWith,
}: EditorTopBarProps) {
  const sidebar = navigator ? (navigator.shown ? 'Hide navigator' : 'Show navigator') : null
  // Typing on a tablet (unit T3; the tablet design's Part 7): the frame follows the keyboard
  // as the phone's does (`editor.css` sizes it), and the line being written stays above it.
  const tablet = useArrangement() === 'tablet'
  useVisualViewportFrame(tablet)
  useCaretAboveKeyboard(tablet)
  return (
    <TopBar
      className="phone-bar--editor"
      title={title}
      subtitle={subtitle}
      primary={primary}
      titleField={titleField}
      back={back}
      lead={
        navigator && sidebar ? (
          <Tooltip label={sidebar}>
            <button type="button" className="phone-bar__act" aria-label={sidebar} aria-expanded={navigator.shown} onClick={navigator.onToggle}>
              <PanelLeftIcon />
            </button>
          </Tooltip>
        ) : null
      }
      actions={
        <>
          {acts ? <UndoButton undo={acts.undo} redo={acts.redo} /> : null}
          {acts && redoButton ? (
            <Tooltip label={acts.redo.label}>
              <button
                type="button"
                className="phone-bar__act"
                aria-label={acts.redo.label}
                aria-disabled={acts.redo.disabled || undefined}
                onClick={press(acts.redo)}
              >
                <RedoIcon />
              </button>
            </Tooltip>
          ) : null}
          {/* Save while a writer's own project has something to save by hand (ADR 0011; on a
              phone it saves as it changes, ADR 0247 point 7, and the row is never live). */}
          {acts && !acts.save.disabled ? (
            <button type="button" className="phone-bar__act phone-bar__act--word" onClick={press(acts.save)}>
              {acts.save.label}
            </button>
          ) : null}
          {acts ? (
            <Tooltip label={acts.properties.label}>
              <button
                type="button"
                className={cn('phone-bar__act', propertiesOpen && 'is-on')}
                aria-label={acts.properties.label}
                aria-expanded={propertiesOpen}
                onClick={press(acts.properties)}
              >
                <PanelRightIcon />
              </button>
            </Tooltip>
          ) : null}
          {moreWith ? (
            <TabletMore redo={acts && !redoButton ? acts.redo : null} onWordCount={onWordCount} more={moreWith} />
          ) : more ? (
            <MoreButton items={more} />
          ) : null}
        </>
      }
    />
  )
}

/** A panel's heights: about half the screen first, then the full height (the record's
 *  Inspector: "medium height first"). */
const PANEL_HEIGHTS: readonly SheetHeight[] = ['medium', 'large']

export interface PanelSheetProps {
  onClose: () => void
  /** The panel's name: "Properties", "Shelf". */
  title: string
  /** The desk's word for hiding it: "Hide properties", "Hide shelf". */
  closeLabel: string
  children: ReactNode
}

/** The Inspector or the Shelf as a nonmodal sheet over the page. */
export function PanelSheet({ onClose, title, closeLabel, children }: PanelSheetProps) {
  return (
    <Sheet
      open
      onClose={onClose}
      title={title}
      modal={false}
      heights={PANEL_HEIGHTS}
      close={{ label: closeLabel }}
      className="phone-panel-sheet"
    >
      {children}
    </Sheet>
  )
}

/* ---- A project's own screen on a phone (the phone design's Part 5) --------------------- */

export interface ProjectScreenProps {
  /** The project's name: Back's words on a list this screen pushes. */
  projectTitle: string
  /** Its rows, from the project tree's model (`buildPhoneProjectScreen`). */
  screen: PhoneProjectScreen
  /** The field over a long list (`folders/findPage.tsx`), and what it keeps while something is typed. */
  find?: ReactNode
  found?: readonly TreeRow[] | null
  /** A row that goes to a page (a document, a view, a material, a section): the page's own
   *  act, which then shows the document's screen. */
  onOpen: (row: TreeRow) => void
  /** The open document's row menu, built as a held press opens it. */
  documentMenu?: () => MenuBarItem[]
  /** The open document's name as a field, while its row's Rename… is under way. */
  renaming?: ReactNode
  /** The create button's Add menu, built as it opens. */
  addMenu?: () => MenuBarItem[]
  /** After an Add row that makes a document runs: the new document's screen is shown. A
   *  material shows itself once it is made, after its file is chosen. */
  onAdded?: () => void
  /** Restore a section from Cuts, the list the Cuts row pushes, and show it in the page; why it
   *  could not come back, for its row, or null. */
  onRestoreCut: (cutId: string) => string | null
  /** The list pushed over this screen, by its row's id, or null. The page holds it, so a
   *  page opened from the list comes back to the list (Back names it). */
  pushed: string | null
  onPush: (id: string | null) => void
  /** A pushed list that is its own screen, drawn in the list's place by its row's id: the
   *  Materials list (ADR 0247 P2G), with its own bar, rows and create button. */
  drawn?: Readonly<Record<string, ReactNode>>
  /** The type's own parts could not be fetched: its first list is every document's title, since
   *  the view that holds them all cannot open. */
  typePartsLost?: boolean
  /** Hidden, not gone, while a page opened from it shows: the list stays under the page. */
  hidden?: boolean
  /** The document just opened at a place (a search result): its screen shows at once, this
   *  one under it (`landOnDocument`). */
  onLand?: () => void
}

/** The desk's word for a row's Back: the screen it returns to, by name. */
const backToProject = (title: string) => `Back to “${title}”`

/**
 * THE PROJECT'S OWN SCREEN (Part 5, mocks 08, 10 and 68): its documents, the open document's
 * own rows under its title, then the project's rows in a card with no heading, and the "Add"
 * button. The document last open is the current row. A row that holds a list (Deliverables,
 * Shorts to cut, Cuts, Materials) pushes that list as a screen of its own, one browser
 * history entry, so Back and the system's Back both return here; every other row opens its
 * page. The bar above is the page's (`EditorTopBar`, with Hand off its primary act).
 */
export function ProjectScreen({
  projectTitle,
  screen,
  find,
  found,
  onOpen,
  documentMenu,
  renaming,
  addMenu,
  onAdded,
  onRestoreCut,
  pushed,
  onPush,
  drawn,
  typePartsLost = false,
  hidden = false,
  onLand,
}: ProjectScreenProps) {
  const { documents, leadRows, typeRows, lists } = screen
  // Wherever its row stands: a show's guest is in a list a row pushes.
  const opened = [...documents, ...leadRows, ...typeRows, ...Object.values(lists).flatMap((pushedList) => pushedList.rows)].find((row) => row.current)?.action
  const openedId = opened?.kind === 'open-document' ? opened.documentId : null
  // Before the first paint of the document just opened: a result lands on its page.
  useLayoutEffect(() => {
    if (openedId !== null && takeLanding(openedId)) onLand?.()
    // Read once per document opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openedId])
  const list = pushed !== null ? screen.lists[pushed] : undefined
  useHistoryLayer(list !== undefined, () => onPush(null))
  const tap = (row: TreeRow) => {
    if (row.id in screen.lists) onPush(row.id)
    else onOpen(row)
  }
  const all = typePartsLost ? undefined : screen.documentsAll
  const type = useType()
  const parts = type?.parts
  const FirstRows = all?.action.kind === 'open-view' && isTypeView(all.action.view) ? parts?.views?.[all.action.view]?.Rows : undefined
  const documentRow = (row: TreeRow, facts?: readonly string[]) =>
    row.current && renaming ? (
      <li key={row.id} className="phone-item phone-item--1 is-current is-editing">
        {renaming}
      </li>
    ) : (
      <DocumentRow key={row.pair?.[0]!.id ?? row.id} row={row} facts={facts} onOpen={onOpen} menu={row.current ? documentMenu : undefined} onHold={hold(row)} />
    )
  const over = (asked: Asked) => type?.acts.showOver(ask(asked))
  /** A folder's menu, or a document's that is not the open one. */
  const hold = ({ folder, action }: TreeRow) => {
    const id = folder ?? (action.kind === 'open-document' ? action.documentId : null)
    return id === null ? undefined : () => over({ kind: 'menu', id, ...(folder !== undefined && { folder: true }), x: 0, y: 0 })
  }
  const inFolder = pushed !== null && list?.folder
  return (
    <div className="phone-project-screen" hidden={hidden}>
      {find}
      {found ? <PlainList>{found.map((row) => (row.folder !== undefined || row.action.kind === 'open-document' ? <DocumentRow key={row.id} row={row} onOpen={tap} onHold={hold(row)} /> : null))}</PlainList> : <>
      {parts?.Top ? (
        <Suspense fallback={null}>
          <parts.Top onOpen={onOpen} />
        </Suspense>
      ) : null}
      {leadRows.length > 0 ? <ListGroup>{leadRows.map((row) => documentRow(row))}</ListGroup> : null}
      {screen.head || documents.length > 0 || leadRows.length === 0 ? <ListGroup heading={screen.head?.label ?? 'Documents'}>
        {all ? documents.map((row) => (row.folder === undefined ? null : <DocumentRow key={row.id} row={row} onOpen={tap} onHold={hold(row)} />)) : null}
        {!all ? (
          documents.map((row) => (row.folder === undefined ? documentRow(row) : <DocumentRow key={row.id} row={row} onOpen={tap} onHold={hold(row)} />))
        ) : FirstRows ? (
          <Suspense fallback={null}>
            <FirstRows
              draw={(id, facts) => {
                const row = documents.find(({ action }) => action.kind === 'open-document' && action.documentId === id)
                return row ? documentRow(row, facts) : null
              }}
            />
          </Suspense>
        ) : null}
        {documents.length === 0 && screen.head?.empty ? <ListRow title={screen.head.empty} disabled /> : null}
        {all ? <ProjectRow row={all} onPress={() => onOpen(all)} /> : null}
      </ListGroup> : null}
      {typeRows.length > 0 ? (
        <ListGroup>
          {typeRows.map((row) =>
            row.action.kind === 'open-document' ? documentRow(row) : <ProjectRow key={row.id} row={row} onPress={() => tap(row)} />,
          )}
        </ListGroup>
      ) : null}
      {screen.documentRows ? (
        <ListGroup heading={screen.documentRows.title} typedHeading>
          {screen.documentRows.rows.map((row) => (
            <ProjectRow key={row.id} row={row} onPress={() => tap(row)} />
          ))}
        </ListGroup>
      ) : null}
      {screen.projectRows.length > 0 ? (
        <ListGroup>
          {screen.projectRows.map((row) => (
            <ProjectRow key={row.id} row={row} onPress={() => tap(row)} />
          ))}
        </ListGroup>
      ) : null}
      </>}
      {addMenu && !found ? (
        <CreateButton
          label="Add"
          items={() => addMenu().map((row) => (row.id === ADD_MATERIAL_ROW || !onAdded ? row : thenShow(row, onAdded)))}
          menuTitle="Add"
        />
      ) : null}
      {list && pushed !== null ? (
        <div className="phone-project-list">
          {drawn?.[pushed] ??
            (list.tray ? (
              <Suspense fallback={null}>
                <Cuts back={{ accessibleName: backToProject(projectTitle), onBack: () => onPush(null) }} onRestore={onRestoreCut} />
              </Suspense>
            ) : (
            <>
              <TopBar title={list.title} back={{ accessibleName: backToProject(projectTitle), onBack: () => onPush(null) }} />
              {list.rows.length === 0 ? (
                <p className="phone-project-list__nothing">{list.empty}</p>
              ) : (
                <PlainList>
                  {list.rows.map((row) =>
                    row.action.kind === 'open-document' ? documentRow(row) : <ListRow key={row.id} title={row.label} detail={row.note} chevron onPress={() => onOpen(row)} />,
                  )}
                </PlainList>
              )}
              {inFolder ? <CreateButton label="Add" onPress={() => over({ kind: 'add', id: inFolder, folder: true, x: 0, y: 0 })} /> : null}
            </>
            ))}
        </div>
      ) : null}
    </div>
  )
}

/** A menu row that runs, then shows what it made; a group's rows each do. */
function thenShow(row: MenuBarItem, show: () => void): MenuBarItem {
  if (row.kind === 'action')
    return {
      ...row,
      run: () => {
        row.run()
        show()
      },
    }
  if (row.kind === 'submenu') return { ...row, items: row.items.map((item) => thenShow(item, show)) }
  return row
}

/** One of the screen's rows: its name, its count trailing while there is one, the chevron. */
function ProjectRow({ row, onPress }: { row: TreeRow; onPress: () => void }) {
  return <ListRow title={row.label} count={row.count} chevron onPress={onPress} />
}

/**
 * A document's row: its name (and its Format where the project mixes Formats, and where it
 * stands in the hand-off), marked current when it is the document last open. That row's held
 * press lifts it with its menu, as the desk's tree row's right-click opens its own. The page in each
 * of its two languages has its own press at the row's end.
 */
function DocumentRow({ row, facts, onOpen, menu, onHold }: { row: TreeRow; facts?: readonly string[]; onOpen: (row: TreeRow) => void; menu?: () => MenuBarItem[]; onHold?: () => void }) {
  const [item, setItem] = useState<HTMLLIElement | null>(null)
  const [held, setHeld] = useState(false)
  const holdRef = useLongPress(() => (menu ? setHeld(true) : onHold?.()))
  const detail = [row.note, row.standing].filter(Boolean).join(' · ')
  return (
    <>
      <ListRow
        rowRef={(element) => {
          setItem(element)
          if (element) element.dataset.rowId = row.folder ?? (row.action.kind === 'open-document' ? row.action.documentId : row.id)
          holdRef(element)
        }}
        glyph={row.folder === undefined ? undefined : <FolderIcon size={24} />}
        title={row.label}
        detail={facts ? <Facts facts={facts} /> : detail || undefined}
        count={row.count}
        current={row.current}
        chevron={!row.pair}
        onPress={() => onOpen(row)}
        className="phone-document-row"
        trailing={
          row.pair && (
            <span className="phone-pair">
              {row.pair.map((page) => (
                <button key={page.id} type="button" className="phone-pair__page" aria-label={page.in === 'ar' ? 'Arabic' : 'English'} aria-pressed={page.open} onClick={() => onOpen({ ...row, action: { kind: 'open-document', documentId: page.id } })}>
                  {page.in.toUpperCase()}
                </button>
              ))}
            </span>
          )
        }
      />
      {held && menu ? <ContextMenu label="Document" items={menu()} x={0} y={0} lift={item} onClose={() => setHeld(false)} /> : null}
    </>
  )
}

/** The facts Word count states, the desk's status bar's (`EditorPage.tsx`). */
export interface WordCountFacts {
  language: string
  save: { live: LiveSaveState | null; waiting: number; onDevice: boolean; saving: boolean; dirty: boolean; savedAt: string }
  /** The length, the format's own unit first ("4 min run · 576 words"). */
  readout: string
  words: number
  /** The reading clock, where the format states a pace; else null. */
  readingMinutes: number | null
  /** The runtime target's minutes, on a spoken format with one set; else null. */
  target: number | null
  /** The words selected on the page, or nothing. */
  selection: string
  unit: LengthUnit
  readingWpm: number
  speakingWpm: number
}

/** The save state in the status bar's own words (`SaveStatus.tsx`, and the bar's own). */
function saveRows({ live, waiting, onDevice, saving, dirty, savedAt }: WordCountFacts['save']): WordCountRow[] {
  if (live === 'saved') return [{ label: 'Saved' }]
  if (live === 'saving') return [{ label: 'Syncing', value: String(waiting) }]
  if (live === 'offline') return [{ label: 'Offline', ...(onDevice ? { value: 'Saved to this device' } : {}) }]
  if (saving) return [{ label: 'Saving…' }]
  if (dirty) return [{ label: 'Unsaved changes' }]
  return savedAt ? [{ label: 'Saved', value: savedAt }] : []
}

/** The format's own figure, the length's first term ("4 min run"). */
const leadOf = (readout: string) => readout.split(' · ')[0] ?? readout

/**
 * Word count's rows: the desk's status bar facts, in its order, each a label and its value. The
 * desk states no separate speaking figure, since the run time is it (ADR 0042), so neither does
 * this. With words selected, the rows count the selection (Pages: "the count updates to reflect
 * only the selected text").
 */
export function wordCountRows(facts: WordCountFacts): WordCountRow[] {
  const reading = (minutes: number): WordCountRow[] => (facts.readingMinutes === null ? [] : [{ label: 'Reading', value: `≈ ${formatMinutes(minutes)}` }])
  const selected = facts.selection.trim()
  if (selected) {
    const words = countWords(selected)
    const minutes = runtimeMinutesForText(selected, facts.unit === 'read-min' ? facts.readingWpm : facts.speakingWpm)
    return [
      { label: 'Length', value: leadOf(formatLengthFigure(words, minutes, facts.unit)) },
      { label: 'Words', value: chromeCount(words) },
      ...reading(runtimeMinutesForText(selected, facts.readingWpm)),
    ]
  }
  return [
    { label: 'Language', value: facts.language },
    ...saveRows(facts.save),
    { label: 'Length', value: leadOf(facts.readout) },
    { label: 'Words', value: chromeCount(facts.words) },
    ...reading(facts.readingMinutes ?? 0),
    ...(facts.target === null ? [] : [{ label: RUNTIME_TARGET_LABEL, value: `${facts.target} min` }]),
  ]
}

export interface DocumentWordCountProps {
  open: boolean
  onClose: () => void
  /** The document's length, the format's own unit first: the status bar's figure. */
  figure: string
  /** The words selected on the page, or nothing. */
  selection: string
  /** The status bar's save time ("6:47 PM"). */
  savedAt: string
  /** Open Word count: the counter's tap. */
  onOpen: () => void
}

/** Word count and its counter (§6.14), from the open document's facts. */
export function DocumentWordCount({ open, onClose, figure, selection, savedAt, onOpen }: DocumentWordCountProps) {
  const [counter, setCounter] = useWordCounterChoice()
  // The counter, when it opened the sheet, for the keyboard to go back to; More's row and the
  // Outline's head line close as the sheet rises, so nothing else is kept.
  const [opener, setOpener] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (!open) setOpener(null)
  }, [open])
  const { activeDocument, activeFormat, wordCount, twoClocks, projectLanguage, liveSaveState, liveSaveDetail, saving, unsaved } = useStudio()
  const { pace } = usePreferences()
  if (!activeDocument) return null
  const spoken = isSpokenSurface(activeFormat)
  const target = spoken ? targetReadout(activeDocument, runtimeTargetOf(activeDocument), activeFormat, pace) : null
  const facts: WordCountFacts = {
    language: projectLanguage.label,
    save: { live: liveSaveState, waiting: liveSaveDetail?.waiting ?? 0, onDevice: liveSaveDetail?.onDevice ?? false, saving, dirty: unsaved.size > 0, savedAt },
    readout: figure,
    words: wordCount,
    readingMinutes: statesAPace(activeFormat) && !plansLengths(activeFormat) ? twoClocks.readingMinutes : null,
    target: target ? target.minutes : null,
    selection,
    unit: activeFormat?.lengthUnit ?? 'read-min',
    readingWpm: clockTempos(activeFormat, pace).readingWpm,
    speakingWpm: spokenWpm(activeDocument, activeFormat, pace),
  }
  return (
    <>
      <WordCountSheet
        open={open}
        onClose={onClose}
        title={selection.trim() ? 'Selection' : (activeFormat?.label ?? 'Document')}
        rows={open ? wordCountRows(facts) : []}
        opener={opener}
      />
      {counter.shown ? (
        <WordCounter
          figure={leadOf(figure)}
          place={counter.place}
          onPlace={(place) => setCounter({ ...counter, place })}
          expanded={open}
          onOpen={(button) => {
            setOpener(button)
            onOpen()
          }}
        />
      ) : null}
    </>
  )
}
