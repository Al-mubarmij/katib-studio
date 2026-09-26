/**
 * THE EDITOR'S SCREENS UNDER 840 (ADR 0247 points 1, 2, 3, 7 and 8): the top bar each screen
 * wears, the sheet a panel rises in, and the status readout. Fetched only where they are
 * drawn, at a phone's or a tablet's width (ADR 0129's budget); the desk never loads them.
 *
 * THE TOP BAR. On a phone the project's own screen shows its title, Back to the Library and
 * the project's More; a document's screen shows what the page holds, Back to the project, and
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
 * Precedent: `reference/patterns/the-navigation-stack.md`, `the-overflow-menu.md` and
 * `reference/patterns/a-document-menu-in-the-title.md` for the bar and its title as a field;
 * `a-sheet-and-its-heights.md` for the panel sheets; `the-tablet-sidebar-and-split-layouts.md`
 * for the sidebar button; `a-status-readout.md` for the readout.
 */
import { useState, type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { ContextMenu, type ScreenBarActs } from '@/pages/editor/ContextMenu'
import type { MenuBarAction } from '@/pages/editor/MenuBar'
import { PanelLeftIcon, PanelRightIcon, RedoIcon, UndoIcon } from '@/shared/icons'
import { Sheet, type SheetHeight } from '@/shared/phone/Sheet'
import { StatusReadout } from '@/shared/phone/StatusReadout'
import { TopBar, type TopBarBack } from '@/shared/phone/TopBar'
import { useLongPress } from '@/shared/phone/useLongPress'
import { Tooltip } from '@/shared/Tooltip'
import { MoreButton, type MenuRows } from './MoreButton'
import './editorScreens.css'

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
}

/** A row's act, run only while the registry says it can. */
const press = (row: MenuBarAction) => () => {
  if (!row.disabled) row.run()
}

/**
 * Undo, the undo arrow named "Undo", and on a held press its menu with Redo (Pages: "Touch and
 * hold [the Undo button], then tap Redo."), the row wearing the redo arrow.
 */
function UndoButton({ undo, redo }: { undo: MenuBarAction; redo: MenuBarAction }) {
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

export function EditorTopBar({ title, back, navigator, acts, propertiesOpen = false, more, titleField }: EditorTopBarProps) {
  const sidebar = navigator ? (navigator.shown ? 'Hide navigator' : 'Show navigator') : null
  return (
    <TopBar
      className="phone-bar--editor"
      title={title}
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
          {more ? <MoreButton items={more} /> : null}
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
      close={{ label: closeLabel, form: 'glyph' }}
      className="phone-panel-sheet"
    >
      {children}
    </Sheet>
  )
}

export interface DocumentStatusProps {
  /** The one figure the desk's status bar leads with for this document. */
  figure: string
  /** The sheet's name: the document's Format. */
  sheetTitle: string
  /** The rest of the desk's status, in its order. */
  children: ReactNode
}

/** The status readout near the foot of the page, and its sheet of the rest. */
export function DocumentStatus({ figure, sheetTitle, children }: DocumentStatusProps) {
  return (
    <StatusReadout figure={figure} sheetTitle={sheetTitle}>
      <ul className="phone-status-facts">{children}</ul>
    </StatusReadout>
  )
}
