/**
 * AN INSTRUMENT'S SCREEN ON A PHONE (ADR 0247 P3A; the phone design's Part 7 and §1.6): the
 * top bar with Back, the screen's name and its More, whose rows are the screen's own with
 * "Studio help" last, opened on the screen's topic; the window scrolling under the bar; a
 * pushed screen holding one history entry, so the system's Back closes it. The screens of the
 * deliverables are built on it, with the frame in its card, a record's removal notice and the
 * headings a list wears. Nothing here reaches the desk.
 *
 * Precedent: `reference/patterns/the-instruments-on-a-phone.md` (Numbers' form, YouTube
 * Studio's edit screen, the HIG's grouped list) and `reference/patterns/the-overflow-menu.md`,
 * laid out by the phone design's Part 7 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useState, type ReactNode } from 'react'
import { autoDir, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { infoNotice } from '@/features/session/notice'
import type { MenuBarAction, MenuBarItem } from '@/pages/editor/MenuBar'
import { MoreButton } from '@/pages/phone/MoreButton'
import { useHelpLink } from '@/shared/helpLink'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { CLOSE_LABEL } from '@/shared/phone/phoneWords'
import { Sheet } from '@/shared/phone/Sheet'
import { TopBar, type TopBarBack, type TopBarPrimary } from '@/shared/phone/TopBar'
import './phoneDeliverables.css'

export interface InstrumentScreenProps {
  title: string
  back: TopBarBack
  /** The screen's own rows, in the desk's words; a break, then Studio help, follow. */
  rows?: readonly MenuBarItem[]
  /** Buttons of the bar before More: the Calendar's month before and after. */
  actions?: ReactNode
  /** The rows drawn in red, last: a record's Remove. */
  destructive?: readonly string[]
  /** The Help page the screen's Studio help opens. */
  helpTopic: string
  /** A screen pushed over another holds one history entry while it shows. */
  pushed?: boolean
  /** The screen's one primary act, trailing after More: Packaging's Description "Done"
   *  (§7.11). Most screens carry none; the bar then ends at More. */
  primary?: TopBarPrimary
  /** No More at all: Packaging's Preview, pushed from the overview's own More, reads
   *  as "Back, 'Preview', no More" (§7.11) — a read-only screen with nothing of its
   *  own to add to the overview's. Every other screen keeps Studio help. */
  noMore?: boolean
  className?: string
  children: ReactNode
}

export function InstrumentScreen({ title, back, actions, rows = [], destructive, helpTopic, pushed = false, primary, noMore = false, className, children }: InstrumentScreenProps) {
  const openHelp = useHelpLink()
  useHistoryLayer(pushed, back.onBack)
  const items: MenuBarItem[] = [
    ...rows,
    ...(rows.length > 0 ? [{ kind: 'separator', id: 'help-break' } as const] : []),
    { kind: 'action', id: 'help.home', label: 'Studio help', run: () => openHelp?.(helpTopic) },
  ]
  return (
    <div className={cn('phone-instrument phone-list-screen', className)}>
      <TopBar title={title} back={back} actions={
          noMore ? undefined : (
            <>
              {actions}
              <MoreButton items={items} destructive={destructive} />
            </>
          )
        } primary={primary} />
      {children}
    </div>
  )
}

/** A row of the screen's More that runs an act, in the desk's words. */
export const menuAct = (id: string, label: string, run: () => void): MenuBarAction => ({ kind: 'action', id, label, run })

/** The id every record's Remove row carries, so the More draws it red. */
export const REMOVE_ROW = 'remove'
export const DESTRUCTIVE_ROWS: readonly string[] = [REMOVE_ROW]

/**
 * The notice after a record is removed, with Undo (Part 7; the Library's "Moved to Trash"
 * form, Part 9). Undo is the studio's own: the removal is one edit on the document.
 */
export function useRemovalNotice(): (text: string) => void {
  const { showNotice, undo } = useStudio()
  return (text) => showNotice({ ...infoNotice(text), action: { label: 'Undo', run: undo } })
}

/** The empty line of a list, in the desk's words. */
export function EmptyLine({ children }: { children: ReactNode }) {
  return <p className="w-empty phone-instrument__empty">{children}</p>
}

/** A group's heading over plain rows (the caption list's count), at the gutter. */
export function PlainHeading({ children }: { children: ReactNode }) {
  return <h2 className="phone-group__heading phone-group__heading--plain">{children}</h2>
}

/** A writer's title as a heading over plain rows or pairs: as typed, in its own direction. */
export function TypedHeading({ children }: { children: string }) {
  return (
    <h2 className="phone-group__heading phone-group__heading--typed phone-group__heading--plain" {...autoDir(children)}>
      {children}
    </h2>
  )
}

/** Two lines under a row's title, where the row has them: the second is the third's place
 *  when there is no second, so a row is never one line with a third. */
export function underLines(second: string | undefined, third: ReactNode): { detail?: ReactNode; extra?: ReactNode } {
  if (second) return third ? { detail: second, extra: third } : { detail: second }
  return third ? { detail: third } : {}
}

/**
 * The frame in its card (§3.10): the desk's own frame inside the desk's preview card, at the
 * column's width; a tap opens it full screen, a sheet at the phone's size.
 */
export function FrameCard({ children }: { children: ReactNode }) {
  const [full, setFull] = useState(false)
  return (
    <>
      <button type="button" className="phone-frame-card" aria-label="Preview" onClick={() => setFull(true)}>
        {children}
      </button>
      {full ? (
        <Sheet open onClose={() => setFull(false)} title="Preview" kind="window" heights={['large']} close={{ label: CLOSE_LABEL }}>
          <div className="phone-frame-full">{children}</div>
        </Sheet>
      ) : null}
    </>
  )
}
