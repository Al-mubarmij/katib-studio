/**
 * A NOTE'S DAY FROM THE MENUS (ADR 0262 point 7): Choose a day… and Take off this day, in a row's menu, in
 * a page's More and File, and where the picker they open stands.
 *
 * Precedent: `reference/patterns/a-day-on-a-note.md`.
 */
import { lazy, Suspense, useState, type ReactNode } from 'react'
import { isolateAuto } from '@katib/core'
import { setDay } from '@katib/core/posts'
import { errorNotice, infoNotice } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'
import type { MenuBarItem } from '../MenuBar'
import { CHOOSE_DAY, NEW_NOTE, TAKE_OFF } from './noteWords'

const picker = () => import('./ChooseDay')
const ChooseDay = lazy(picker)
/** Fetched before the row is pressed: a browser opens its picker only while the press is new. */
export const preloadPicker = () => void picker().catch(() => {})

interface Dated {
  id: string
  title: string
  day?: string | null
  publishedAt?: string
}

export async function takeOffDay({ changeDocument, showNotice }: Pick<ReturnType<typeof useStudio>, 'changeDocument' | 'showNotice'>, { id, title, day }: Dated): Promise<void> {
  if (!day) return
  if (!(await changeDocument(id, (doc) => setDay(doc, null)))) return showNotice(errorNotice('Sorry, that could not be changed.'))
  showNotice({ ...infoNotice(`“${isolateAuto(title || NEW_NOTE)}” has no day now`), action: { label: 'Undo', run: () => void changeDocument(id, (doc) => (doc.day === undefined ? setDay(doc, day) : doc)) } })
}

/** The rows of a note's own menu, and the picker the first of them opens. What went out has none. */
export function useDayRows(studio: Pick<ReturnType<typeof useStudio>, 'changeDocument' | 'showNotice'>): { rows: (note: Dated, at: { x: number; y: number }) => MenuBarItem[]; asking: ReactNode } {
  const [asked, setAsked] = useState<{ id: string; at: { x: number; y: number } } | null>(null)
  return {
    rows: (note, at) =>
      note.publishedAt
        ? []
        : [
            { kind: 'action', id: 'note-day', label: CHOOSE_DAY, run: () => setAsked({ id: note.id, at }) },
            ...(note.day ? [{ kind: 'action', id: 'note-no-day', label: TAKE_OFF, run: () => void takeOffDay(studio, note) } as const] : []),
          ],
    asking: asked ? (
      <Suspense fallback={null}>
        <ChooseDay id={asked.id} at={asked.at} onDone={() => setAsked(null)} />
      </Suspense>
    ) : null,
  }
}

/** The same for the page that is open, from its More, from File and from the bar. */
export function OpenDay({ id, onDone }: { id: string; onDone: () => void }) {
  return (
    <Suspense fallback={null}>
      <ChooseDay id={id} at={{ x: Math.round(window.innerWidth / 2), y: Math.round(window.innerHeight / 3) }} onDone={onDone} />
    </Suspense>
  )
}
