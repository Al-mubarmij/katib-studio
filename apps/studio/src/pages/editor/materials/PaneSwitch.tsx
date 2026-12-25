/**
 * THE CHEVRON BESIDE THE PANE'S TITLE, and what it lists: every material by its title and kind, and
 * what the project's type can show in the same pane (`TypeParts.pane`, a show's questions). It is a
 * file of its own so that the type's pane does not bring the material reader with it.
 *
 * Precedent: reference/patterns/a-materials-own-page.md, its rows of 2026-09-26 (the list of every
 * material from the header).
 */
import type { MaterialItem } from '@katib/core'
import { ChevronDownIcon } from '@/shared/icons'
import { useKebabMenu } from '@/shared/overflowCollapse'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { materialName } from './materialName'

/** The pane's name while it has nothing to show, and the chevron's: the Navigator branch's own. */
export const MATERIALS = 'Materials'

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

/** Every material by its title and kind, the one shown ticked: the pane's chevron, and the
 *  More of the phone's sheet (ADR 0247 P2G). */
export function materialRows(materials: readonly MaterialItem[], shownId: string | null, onShow: (materialId: string) => void): MenuBarItem[] {
  return materials.map((item) => ({
    kind: 'action',
    id: `material.show.${item.id}`,
    label: `${materialName(item)} · ${materialKind(item)}`,
    checked: item.id === shownId,
    run: () => onShow(item.id),
  }))
}

export function PaneSwitch({ name = MATERIALS, rows }: { name?: string; rows: readonly MenuBarItem[] }) {
  const kebab = useKebabMenu(true)
  return (
    <>
      <Tooltip label={name}>
        <button
          type="button"
          className="ed-dock-collapse mr-pane__switch"
          ref={kebab.buttonRef}
          aria-label={name}
          aria-haspopup="menu"
          aria-expanded={kebab.at !== null}
          onMouseDown={kebab.onKebabMouseDown}
          onClick={kebab.onKebabClick}
        >
          <ChevronDownIcon />
        </button>
      </Tooltip>
      {kebab.at && <ContextMenu key={`material-switch-${kebab.at.x}-${kebab.at.y}`} label={name} items={rows} x={kebab.at.x} y={kebab.at.y} onClose={kebab.close} />}
    </>
  )
}
