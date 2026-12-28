import { lazy, Suspense } from 'react'
import type { TypeRowProps } from '../typeParts'

const NoteDayRows = lazy(() => import('./NoteDayRows'))

/** The Inspector's row for a note's day, and for a post's written in the Notebook. */
export const DAY_ROW = {
  at: 'document' as const,
  Row: (props: TypeRowProps) => (
    <Suspense fallback={null}>
      <NoteDayRows {...props} />
    </Suspense>
  ),
}
