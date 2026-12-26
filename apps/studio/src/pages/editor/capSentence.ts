import { useCallback } from 'react'
import { capCount, capSentence, type LengthCap, type Section } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { useFetched } from './useFetched'

const loadPasted = () => import('./calendar/asPasted')

/**
 * What is left of a part's published length, in one sentence. X counts a post its own way, and its count
 * is fetched where the open page has such a part (ADR 0258): until it is here there is no sentence, since
 * another count would be the wrong number. `capped` is any cap of the page's.
 */
export function useCapSentence(capped: LengthCap | undefined): (section: Section, cap: LengthCap) => string | undefined {
  const { activeDocument, activeProject } = useStudio()
  const pasted = useFetched(capped?.countedIn === 'x', loadPasted)
  return useCallback(
    (section, cap) =>
      cap.countedIn !== 'x'
        ? capSentence(capCount(section.body, cap), cap.unit)
        : pasted && activeDocument
          ? capSentence(pasted.countPasted(activeDocument, activeProject, section, cap), cap.unit)
          : undefined,
    [pasted, activeDocument, activeProject],
  )
}
