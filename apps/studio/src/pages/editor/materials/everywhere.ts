/** What the project's other pages say of its materials (ADR 0259 point 2), read while somebody looks. */
import { useEffect, useState } from 'react'
import type { MaterialItem, StudioDocument } from '@katib/core'
import type { PageNaming } from '@/features/session/materialsHere'
import type { StudioValue } from '@/features/session/StudioProvider'

/** The other pages that name a material, read again as the project or its materials change; null until they
 *  have been, and while not `on`. */
export function useNamedElsewhere(on: boolean, { materialsNamedElsewhere, documents, activeDocument, projectMaterials }: StudioValue): readonly PageNaming[] | null {
  const [pages, setPages] = useState<readonly PageNaming[] | null>(null)
  const openId = activeDocument?.id
  useEffect(() => {
    if (!on) return setPages(null)
    let here = true
    void materialsNamedElsewhere().then((read) => here && setPages(read))
    return () => {
      here = false
    }
  }, [on, materialsNamedElsewhere, documents, openId, projectMaterials])
  return pages
}

/** The open page as it goes out: with its own materials, those it names, and those of the project that no
 *  page names, which would else be in no file. */
export function withUnnamed(page: StudioDocument, shared: readonly MaterialItem[] | undefined, elsewhere: readonly PageNaming[] | null): StudioDocument {
  if (!elsewhere) return page
  const named = new Set([
    ...(page.materials ?? []).map(({ id }) => id),
    ...elsewhere.flatMap(({ links = [], passageLinks = [], markedPassages = [] }) => [...links.map(({ materialId }) => materialId), ...[...passageLinks, ...markedPassages].map(({ material }) => material.materialId)]),
  ])
  const loose = (shared ?? []).filter(({ id }) => !named.has(id))
  return loose.length > 0 ? { ...page, materials: [...(page.materials ?? []), ...loose] } : page
}
