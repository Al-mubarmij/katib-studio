/** What the folders open over the page, fetched when one is asked for. */
import { lazy, Suspense } from 'react'
import { useType } from '../typeParts'
import { askedOf } from './asked'

const FolderWindows = lazy(() => import('./FolderWindows'))

export function FolderOver() {
  const acts = useType()?.acts
  const asked = askedOf(acts?.over)
  return asked ? (
    <Suspense fallback={null}>
      <FolderWindows key={acts!.over} asked={asked} />
    </Suspense>
  ) : null
}
