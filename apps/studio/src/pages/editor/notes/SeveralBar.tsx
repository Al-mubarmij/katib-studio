/**
 * WHAT IS DONE WITH THE NOTES CHOSEN, at the foot of their list (ADR 0262, drawing 10): Teleprompter,
 * Merge, Move and Trash. The same are in the menu of a row that is one of them. Teleprompter
 * reads them one after another.
 *
 * Precedent: `reference/patterns/several-rows-chosen.md`.
 */
import { lazy, Suspense, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { useStudio } from '@/features/session/StudioProvider'
import { partNotLoaded } from '@/features/session/notice'
import { sayDimmedReason } from '@/shared/dimmedReason'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { Tooltip } from '@/shared/Tooltip'
import type { MenuBarItem } from '../MenuBar'
import { READ_VIEW } from './noteWords'
import { chooseToRead } from './chosenToRead'
import type { Choosing } from './useChoosing'

const MoveWindow = lazy(() => import('./MoveWindow'))
const PhoneReadSeveral = lazy(() => import('@/pages/library/PhoneReadSeveral'))

export interface SeveralAct {
  id: string
  label: string
  /** Why not yet, or null. */
  why: string | null
  run: () => void
}

/** The acts on the notes chosen, and the window one of them asks its question in. `out` is the list of
 *  what went out, which stays as it went; `showView` is the desk's, which reads in the page's place. */
export function useSeveral(choosing: Choosing, out: boolean, showView?: (view: typeof READ_VIEW) => void, inFolder = false): { acts: SeveralAct[]; asking: ReactNode } {
  const studio = useStudio()
  const storage = useStudioStorage()
  const latest = useRef(studio)
  latest.current = studio
  const [reading, setReading] = useState<readonly string[] | null>(null)
  const [moving, setMoving] = useState<readonly string[] | null>(null)
  const { ids, end } = choosing
  const [now, run] = useMemo(() => {
    const now = () => latest.current
    return [
      now,
      (act: () => Promise<void>) => {
        end()
        void act().catch(() => now().showNotice(partNotLoaded()))
      },
    ]
  }, [end])
  // The same ones until what is chosen changes, so typing draws no list again.
  const acts = useMemo((): SeveralAct[] => {
    const none = ids.length === 0 ? 'No note is selected.' : null
    return [
      {
        id: 'teleprompter',
        label: 'Teleprompter',
        why: none,
        run: () => {
          end()
          if (!showView) return setReading(ids)
          chooseToRead(ids)
          showView(READ_VIEW)
        },
      },
      ...(out
        ? []
        : [{ id: 'merge', label: 'Merge', why: ids.length < 2 ? 'Select two notes or more.' : null, run: () => run(async () => (await import('./several')).mergeNotes(now, ids)) }]),
      { id: 'move', label: 'Move', why: none, run: () => setMoving(ids) },
      { id: 'trash', label: 'Trash', why: none, run: () => run(async () => (await import('./several')).trashNotes(now, ids)) },
    ]
  }, [ids, out, now, run, end, showView])
  return {
    acts,
    asking: reading ? (
      <Suspense fallback={null}>
        <PhoneReadSeveral ids={reading} onDone={() => setReading(null)} />
      </Suspense>
    ) : moving ? (
      <Suspense fallback={null}>
        <MoveWindow onClose={() => setMoving(null)} onMove={(to) => run(async () => (await import('./moveNote')).moveNotes(now, storage, moving, to))} inFolder={inFolder} {...(!out && { onFolder: (folder) => run(async () => (await import('../folders/arrange')).moveIn(now(), moving, folder)) })} />
      </Suspense>
    ) : null,
  }
}

export const severalRows = (acts: readonly SeveralAct[]): MenuBarItem[] =>
  acts.map(({ id, label, why, run }) => ({ kind: 'action', id: `notes-${id}`, label, disabled: why !== null, ...(why !== null && { disabledReason: why }), run }))

/** `icons`, by an act's id, on a phone, whose bar has one over each word. */
export function SeveralBar({ acts, icons }: { acts: readonly SeveralAct[]; icons?: Readonly<Record<string, ReactNode>> }) {
  return (
    <div className={icons ? 'nb-several nb-several--phone' : 'nb-several'} role="group" aria-label="Selected notes">
      {acts.map((act) => (
        <Act key={act.id} act={act} icon={icons?.[act.id]} />
      ))}
    </div>
  )
}

function Act({ act: { label, why, run }, icon }: { act: SeveralAct; icon?: ReactNode }) {
  const reason = useId()
  const button = (
    <button
      type="button"
      className={icon ? 'nb-several__act' : 'ed-control'}
      aria-disabled={why !== null || undefined}
      aria-describedby={why === null ? undefined : reason}
      onClick={() => (why === null ? run() : sayDimmedReason(why))}
    >
      {icon}
      {label}
    </button>
  )
  return (
    <>
      {why === null || icon ? button : <Tooltip label={why}>{button}</Tooltip>}
      {why === null ? null : (
        <span id={reason} className="w-visually-hidden">
          {why}
        </span>
      )}
    </>
  )
}

/** The mark a row is chosen by: empty, or the number it is. */
export function Mark({ at }: { at: number | undefined }) {
  return <span className={at === undefined ? 'nb-mark' : 'nb-mark is-on'}>{at}</span>
}
