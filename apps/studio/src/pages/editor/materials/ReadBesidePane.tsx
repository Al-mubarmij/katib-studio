/**
 * Precedent: reference/patterns/the-reading-pane-beside-the-editor.md, the pane beside
 * the writing (Scrivener's copyholder: its header bar and its close);
 * reference/patterns/a-materials-own-page.md, its rows of 2026-09-26 (the list of every
 * material from the header, the add from inside the pane, and the empty pane); and
 * reference/patterns/the-window-splitter.md, the divider. Every word it shows is in one
 * of them (ADR 0237).
 */
/**
 * THE PANE BESIDE THE WRITING, A DOOR OF ITS OWN (ADR 0031, ADR 0244 §3; the owner,
 * 2026-09-26: the Materials button must open the materials without the Navigator). It is
 * fetched the first time the pane shows, and it brings the reader with it; the reader's
 * `PaneMaterial` is what it shows (ADR 0129's budget: the reader's chunk was full).
 *
 *  - **`ReadBesidePane`**, the pane: its divider, and one material or, while the document
 *    has none, the empty pane. The divider stays mounted when the material changes;
 *    everything a material holds (the words in hand, whether it is being edited) starts
 *    afresh with the next one.
 *  - **`MaterialSwitch`**, the chevron beside the pane's title: every material by its
 *    title and kind, the one showing ticked, then the Navigator's own "Add material" rows.
 *    Scrivener's header bar names the one document shown and steps to the others from the
 *    bar itself; the Binder's list stays the Navigator's (`a-materials-own-page.md`, rows
 *    of 2026-09-26).
 *  - **`PaneEmpty`**, the pane with nothing to read yet: its name and its close, then the
 *    Navigator's own empty line and "Add material" in the body, as VS Code's empty view
 *    shows its one line and its button in the view itself.
 *
 * One press opens either menu; a second shows the material chosen or starts the one added.
 * The Navigator's Materials branch stays a second way in.
 */
import { useEffect, type PointerEvent as ReactPointerEvent } from 'react'
import type { MaterialItem } from '@katib/core'
import { ChevronDownIcon, CloseIcon, PlusIcon } from '@/shared/icons'
import { useKebabMenu } from '@/shared/overflowCollapse'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { Resizer } from '../Resizer'
import { PaneMaterial, type PaneMaterialProps } from './MaterialReader'
import { materialName } from './materialName'
import { useWrites } from '@/shared/projectLimit'

export interface ReadBesidePaneProps extends Omit<PaneMaterialProps, 'material' | 'takeFocus' | 'switcher'> {
  /** The material shown, or null while the document has none to read. */
  material: MaterialItem | null
  /**
   * Where the caret goes as the pane appears: a material's own fields (`PaneMaterial`),
   * or, in the empty pane, its "Add material", where the Materials button puts the
   * keyboard. The pane takes it itself, because it loads on demand.
   */
  takeFocus?: PaneMaterialProps['takeFocus'] | 'add'
  /** Every material of the document, in its own order: the pane's list (the chevron). */
  materials: readonly MaterialItem[]
  /** Show another material here, in this one's place. */
  onShow: (materialId: string) => void
  /** The ways a material comes in: the Navigator's own "Add material" rows, the same ones. */
  addRows: readonly MenuBarItem[]
  /** What else the pane can show here (a guest's answers), first in the title's menu. */
  otherRows?: readonly MenuBarItem[]
  /** Drag to resize the pane: the pointer pattern the docks' dividers use. */
  onResizeStart: (e: ReactPointerEvent) => void
  /** The pane's width and its bounds: the keys and Home/End resize it too. */
  resizerValue: number
  resizerMin: number
  resizerMax: number
  /** The width a double-click on the divider puts back. */
  resizerDefault: number
  onResizerChange: (next: number) => void
  /** Under 600, what the phone's sheet over the page reads (ADR 0247 P2G); absent on the desk. */
  phone?: PhoneBesideSeam
}

/** What the editor page hands the sheet a phone reads a material in (ADR 0247 P2G). */
export interface PhoneBesideSeam {
  /** The sheet shows: the document's page is on screen, and no other sheet is up. */
  shown: boolean
  /** Why this person may not change the project, or null (`roleLimits.ts`). */
  editLimit: string | null
}

/** The pane's own id, which its divider names as the pane it sizes (`aria-controls`). */
const PANE_ID = 'mr-pane'

/** The pane's name while it has nothing to show, and the chevron's: the Navigator branch's own. */
const MATERIALS = 'Materials'

/**
 * What kind of material it is, in the words of the ways it came in (ADR 0244 §2: "From a
 * file…", "From a web address…", "Paste text"): the chevron's rows name each by its title
 * and its kind.
 */
export function materialKind(material: MaterialItem): string {
  if (material.file) return 'File'
  if (material.address !== undefined) return 'Web address'
  return 'Text'
}

/** On a phone the editor page draws the sheet in its place (`PhoneMaterials.tsx`), with these
 *  same props and `phone`. */
export function ReadBesidePane(props: ReadBesidePaneProps) {
  const { material, takeFocus, resizerValue, resizerMin, resizerMax, resizerDefault, onResizerChange, onResizeStart } = props
  return (
    <aside id={PANE_ID} className="mr-pane" aria-label={material ? materialName(material) : MATERIALS}>
      {/* The divider is a sibling of the header and the body, in a pane that does not
          scroll, so it spans the pane's whole edge at every scroll position (ADR 0244
          §3; `the-window-splitter.md` Differences row 2). */}
      <Resizer
        edge="start"
        label="Resize materials pane"
        value={resizerValue}
        min={resizerMin}
        max={resizerMax}
        defaultValue={resizerDefault}
        controls={PANE_ID}
        onChange={onResizerChange}
        onResizeStart={onResizeStart}
      />
      {material ? (
        <PaneMaterial
          key={material.id}
          {...props}
          material={material}
          takeFocus={takeFocus === 'add' ? null : takeFocus}
          switcher={<MaterialSwitch materials={props.materials} shownId={material.id} onShow={props.onShow} addRows={props.addRows} otherRows={props.otherRows} />}
        />
      ) : (
        <PaneEmpty {...props} />
      )}
    </aside>
  )
}

/** Every material by its title and kind, the one shown ticked: the pane's chevron, and the
 *  More of the phone's sheet (ADR 0247 P2G). */
export function materialRows(materials: readonly MaterialItem[], shownId: string, onShow: (materialId: string) => void): MenuBarItem[] {
  return materials.map((item) => ({
    kind: 'action',
    id: `material.show.${item.id}`,
    label: `${materialName(item)} · ${materialKind(item)}`,
    checked: item.id === shownId,
    run: () => onShow(item.id),
  }))
}

function MaterialSwitch({
  materials,
  shownId,
  onShow,
  addRows,
  otherRows = [],
}: {
  materials: readonly MaterialItem[]
  shownId: string
  onShow: (materialId: string) => void
  addRows: readonly MenuBarItem[]
  otherRows?: readonly MenuBarItem[]
}) {
  const kebab = useKebabMenu(true)
  const rows: MenuBarItem[] = [...otherRows, ...materialRows(materials, shownId, onShow), { kind: 'separator', id: 'material.show-separator' }, ...addRows]
  return (
    <>
      <Tooltip label={MATERIALS}>
        <button
          type="button"
          className="ed-dock-collapse mr-pane__switch"
          ref={kebab.buttonRef}
          aria-label={MATERIALS}
          aria-haspopup="menu"
          aria-expanded={kebab.at !== null}
          onMouseDown={kebab.onKebabMouseDown}
          onClick={kebab.onKebabClick}
        >
          <ChevronDownIcon />
        </button>
      </Tooltip>
      {kebab.at && (
        <ContextMenu
          key={`material-switch-${kebab.at.x}-${kebab.at.y}`}
          label={MATERIALS}
          items={rows}
          x={kebab.at.x}
          y={kebab.at.y}
          onClose={kebab.close}
        />
      )}
    </>
  )
}

/** The empty pane's header and body, inside the pane's aside and beside its divider. */
function PaneEmpty({ addRows, onClose, takeFocus, onFocusTaken }: ReadBesidePaneProps) {
  const edits = useWrites()
  const add = useKebabMenu(true)
  useEffect(() => {
    if (takeFocus !== 'add') return
    add.buttonRef.current?.focus()
    onFocusTaken?.()
  }, [takeFocus, onFocusTaken, add.buttonRef])
  return (
    <>
      <header className="ed-dock-head mr-pane__head">
        <div className="mr-pane__titles">
          <h2 className="w-row-title mr-pane__title mr-pane__title--list">{MATERIALS}</h2>
        </div>
        <button type="button" className="ed-dock-collapse mr-pane__close" aria-label="Close the materials pane" onClick={onClose}>
          <CloseIcon />
        </button>
      </header>
      <div className="mr-pane__body mr-pane__empty">
        <p className="w-empty">No materials yet</p>
        <button
          type="button"
          className="ed-control ed-control--accent mr-pane__add"
          ref={add.buttonRef}
          aria-haspopup="menu"
          aria-expanded={add.at !== null}
          onMouseDown={add.onKebabMouseDown}
          {...edits.press(add.onKebabClick)}
        >
          <PlusIcon size={14} />
          Add material
        </button>
        {add.at && (
          <ContextMenu
            key={`material-add-${add.at.x}-${add.at.y}`}
            label="Add material"
            items={addRows}
            x={add.at.x}
            y={add.at.y}
            onClose={add.close}
          />
        )}
      </div>
    </>
  )
}
