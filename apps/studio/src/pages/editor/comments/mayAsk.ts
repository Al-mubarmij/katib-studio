/** Whether somebody can be asked here, and what waits be caught up on (C9-7): everywhere but in the
 *  Notebook, which is its writer's alone and shows no Catch up (ADR 0262). */
import { isHomeProject } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'

export const useMayAsk = (): boolean => {
  const { activeProject } = useStudio()
  return !activeProject || !isHomeProject(activeProject)
}
