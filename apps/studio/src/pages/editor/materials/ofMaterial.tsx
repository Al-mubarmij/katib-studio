/** What somebody with some of a project's pages may change of a material (ADR 0259 point 10): one that a page
 *  of theirs keeps, and none of what the project keeps for all its pages. */
import { useContext, useMemo, type ReactNode } from 'react'
import { PagesOnly } from '@/shared/projectLimit'

export const useMaterialLimit = (id: string): string | null => useContext(PagesOnly)?.('edit.removeMaterial', id) ?? null

export function OfMaterial({ id, children }: { id: string; children: ReactNode }) {
  const why = useMaterialLimit(id)
  return <PagesOnly.Provider value={useMemo(() => () => why, [why])}>{children}</PagesOnly.Provider>
}
