/**
 * THE PANE BESIDE THE PAGE HOLDING SOMETHING OF THE TYPE'S OWN, where a material is read: the show's
 * questions or a guest's page beside an episode (ADR 0238), and the feed beside a post (ADR 0258). On
 * a phone it is the sheet over the lower half of the page. The menu of its title goes to the others
 * and to the materials.
 *
 * Precedent: `reference/patterns/the-reading-pane-beside-the-editor.md`, and the sheet of
 * `reference/patterns/reading-a-second-document-beside-the-writing.md`.
 */
import { type ReactNode } from 'react'
import { Bidi } from '@katib/ui'
import { CloseIcon, OpenInFullIcon } from '@/shared/icons'
import { MoreButton } from '@/pages/phone/MoreButton'
import { Sheet } from '@/shared/phone/Sheet'
import { Tooltip } from '@/shared/Tooltip'
import type { MenuBarItem } from '../MenuBar'
import { materialRows, PaneSwitch } from '../materials/PaneSwitch'
import '../materials/materials.css'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { Resizer } from '../Resizer'
import './beside.css'

const PANE_ID = 'mr-pane'
const OPEN = 'Open in full'

interface BesidePaneProps {
  pane: ReadBesidePaneProps
  title: string
  /** The names of its two controls. */
  close: string
  resize: string
  /** To the page it shows, where it has one. */
  onOpen?: () => void
  children: ReactNode
}

export function BesidePane({ pane, title, close, resize, onOpen, children }: BesidePaneProps) {
  const { phone, onClose } = pane
  const rows = [...(pane.otherRows ?? []), ...materialRows(pane.materials, null, pane.onShow)]
  if (phone) {
    // The sheet goes with the page it was over.
    const open = () => {
      onClose()
      onOpen?.()
    }
    const more: MenuBarItem[] = [
      ...(onOpen ? [{ kind: 'action', id: 'type.pane.open', label: OPEN, run: open } as const] : []),
      ...(onOpen && rows.length > 1 ? [{ kind: 'separator', id: 'type.pane.open-separator' } as const] : []),
      ...(rows.length > 1 ? rows : []),
    ]
    return phone.shown ? (
      <Sheet open title={title} heights={['medium', 'large']} onClose={onClose} close={{ label: close }} className="qb-sheet" barEnd={more.length > 0 ? <MoreButton items={more} menuLabel={title} /> : null}>
        {children}
      </Sheet>
    ) : null
  }
  return (
    <aside id={PANE_ID} className="mr-pane" aria-label={title}>
      <Resizer
        edge="start"
        label={resize}
        value={pane.resizerValue}
        min={pane.resizerMin}
        max={pane.resizerMax}
        defaultValue={pane.resizerDefault}
        controls={PANE_ID}
        onChange={pane.onResizerChange}
        onResizeStart={pane.onResizeStart}
      />
      <header className="ed-dock-head mr-pane__head">
        <div className="mr-pane__titles">
          <h2 className="w-row-title mr-pane__title qb-title">
            <Bidi>{title}</Bidi>
          </h2>
          <PaneSwitch name="Read beside" rows={[...rows, { kind: 'separator', id: 'material.show-separator' }, ...pane.addRows]} />
        </div>
        {onOpen ? (
          <Tooltip label={OPEN}>
            <button type="button" className="ed-dock-collapse mr-pane__open" aria-label={OPEN} onClick={onOpen}>
              <OpenInFullIcon />
            </button>
          </Tooltip>
        ) : null}
        <button type="button" className="ed-dock-collapse mr-pane__close" aria-label={close} onClick={onClose}>
          <CloseIcon />
        </button>
      </header>
      <div className="mr-pane__body">{children}</div>
    </aside>
  )
}
