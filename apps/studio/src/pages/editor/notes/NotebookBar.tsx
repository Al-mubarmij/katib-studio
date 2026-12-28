/** The Notebook's acts on the open page, at the end of the project bar (ADR 0262; drawings 02 and 03):
 *  Turn into, and Copy with the other ways out under its arrow. A phone has them in its More.
 *
 *  Precedent: `reference/patterns/turning-a-note-into-something.md`. */
import { namedByFirstLine } from '@katib/core'
import { partNotLoaded } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { ChevronDownIcon } from '@/shared/icons'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { Tooltip } from '@/shared/Tooltip'
import { MenuBar } from '../MenuBar'
import { useType } from '../typeParts'
import { MenuButton } from '../typeViews/MenuButton'
import { copy, copyLabel, forX, NOTHING, openInX, outOf, publish, useNext, whyNotX } from './noteActs'
import { DAY, OPEN_IN_X, published, turnMenu } from './noteRows'
import { CHOOSE_DAY } from './noteWords'
import './bar.css'

export function NotebookBar() {
  const studio = useStudio()
  const acts = useType()?.acts
  const storage = useStudioStorage()
  const out = outOf(studio)
  const at = useNext(studio.activeDocument?.id, out)
  if (!acts || !namedByFirstLine(studio.activeFormat, studio.activeProject)) return null
  const empty = out.posts.length === 0
  const start = (typeId: string) =>
    void import('./moveNote').then(({ moveNotes }) => moveNotes(acts.studio, storage, [studio.activeDocument!.id], { typeId }), () => studio.showNotice(partNotLoaded()))
  const ways = () => {
    const why = whyNotX(studio)
    return [
      ...(forX(studio.activeFormat) ? [{ kind: 'action', id: 'x', label: OPEN_IN_X, ...(why && { disabled: true, disabledReason: why }), run: () => openInX(acts.studio()) } as const] : []),
      { kind: 'action', id: 'published', label: published(studio), run: () => void publish(acts, studio.activeDocument?.publishedAt === undefined) } as const,
      ...(studio.activeDocument?.publishedAt === undefined ? [{ kind: 'action', id: 'day', label: CHOOSE_DAY, run: () => acts.showOver(DAY) } as const] : []),
    ]
  }
  return (
    <div className="nb-bar">
      <MenuBar name="Turn into" className="nb-bar__turn" menus={[turnMenu(acts, studio, start)]} />
      <div className="nb-bar__out">
        <Tooltip label={empty ? NOTHING : undefined}>
          <button type="button" className="ed-control nb-bar__copy" aria-disabled={empty || undefined} onClick={() => (empty ? undefined : void copy(acts.studio()))}>
            {copyLabel(out, at)}
          </button>
        </Tooltip>
        <MenuButton name="More options" className="nb-bar__more" items={ways}>
          <span className="w-visually-hidden">More options</span>
          <ChevronDownIcon />
        </MenuButton>
      </div>
    </div>
  )
}
