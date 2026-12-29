/** The facts a part says, in Properties; nothing of it is fetched in a project with none. */
import { lazy, Suspense } from 'react'
import { factsOf } from '@katib/core/projectFacts'
import { useStudio } from '@/features/session/StudioProvider'
import type { TypeRowProps } from '../typeParts'

const Card = lazy(() => import('./SaidHereCard').then((m) => ({ default: m.SaidHereCard })))

export function SaidHere(props: TypeRowProps) {
  const { activeProject } = useStudio()
  if (!props.section || factsOf(activeProject).length === 0) return null
  return (
    <Suspense fallback={null}>
      <Card {...props} section={props.section} />
    </Suspense>
  )
}
