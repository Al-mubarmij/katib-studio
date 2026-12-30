/**
 * A PAGE THAT CAME FROM ANOTHER PROJECT SAYS SO (ADR 0259 point 13), among the page's facts in Properties. Joins the
 * open type's parts at their one seam (`typeParts.ts`) in a project that is a copy.
 */
import { lazy, Suspense } from 'react'
import { cameFromOf, pageCameFrom } from '@katib/core/cameFrom'
import { useStudio } from '@/features/session/StudioProvider'
import type { TypeParts, TypeRowProps } from '../typeParts'

const FirstRow = lazy(() => import('./FirstRow'))

function PageFrom({ document: page, push }: TypeRowProps) {
  const { activeProject } = useStudio()
  const from = cameFromOf(activeProject)
  const was = pageCameFrom(activeProject, page.id)
  return from && was !== null ? (
    <Suspense fallback={null}>
      <FirstRow from={from} at={{ page: was }} phone={push !== undefined} />
    </Suspense>
  ) : null
}

/** The type's parts, or none, and this with them. */
export const withCameFrom = (parts: TypeParts | null): TypeParts => ({ ...parts, rows: [...(parts?.rows ?? []), { at: 'document', Row: PageFrom }] })
