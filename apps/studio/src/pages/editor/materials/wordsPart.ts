/**
 * HOW THE WORDS OF SOME MATERIALS ARE DRAWN, once it is here: a count written out (`ProofText.tsx`, ADR 0261)
 * and a recording's transcript (`SpokenWords.tsx`, ADR 0259 point 4). A page of any other text asks for
 * neither, and until a part has come its words stand as they are.
 */
import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import type { MaterialItem } from '@katib/core'
import { recordingType } from '@/shared/clientFile'

type Part = ComponentType<{ material: MaterialItem; words: (start: number, end: number) => ReactNode }>
type Kind = 'proof' | 'spoken'

const here: Partial<Record<Kind, Part>> = {}
const fetched: Record<Kind, () => Promise<{ default: Part }>> = {
  proof: () => import('./ProofText'),
  spoken: () => import('./SpokenWords'),
}

export function useWordsPart({ proof, file, body }: MaterialItem): Part | null {
  const kind: Kind | null = proof ? 'proof' : file && body !== '' && recordingType(file) ? 'spoken' : null
  const [, setCame] = useState(0)
  useEffect(() => {
    if (!kind || here[kind]) return
    let shown = true
    void fetched[kind]().then(
      (part) => {
        here[kind] = part.default
        if (shown) setCame((count) => count + 1)
      },
      () => {},
    )
    return () => {
      shown = false
    }
  }, [kind])
  return (kind && here[kind]) ?? null
}
