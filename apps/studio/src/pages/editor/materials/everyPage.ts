/**
 * WHAT EVERY PAGE SAYS OF ONE MATERIAL (ADR 0259 point 2): the material is the project's, so its page and
 * the pane beside the writing show the links and the marked words of every page, and each one of another
 * page says which.
 */
import type { PageNaming } from '@/features/session/materialsHere'
import type { MaterialReaderProps, MaterialViewProps } from './MaterialReader'

/** The name of the page a link or a mark is on, where that is not the open one. */
export type PageOf = (id: string) => string | undefined

/** A material's surface with what the other pages say of it after what the open one does. */
export function withEveryPage<P extends MaterialReaderProps & Pick<MaterialViewProps, 'sectionLinks' | 'onJumpSection'>>(props: P): P & { pageOf: PageOf } {
  const { material, onOpenPage } = props
  const elsewhere = props.elsewhere ?? []
  const its = (one: { material: { materialId: string } }) => one.material.materialId === material.id
  const from = new Map<string, PageNaming>()
  const of = <T extends { id: string }>(page: PageNaming, all: readonly T[]): readonly T[] => {
    for (const { id } of all) from.set(id, page)
    return all
  }
  return {
    ...props,
    passageLinks: [...props.passageLinks, ...elsewhere.flatMap((page) => of(page, (page.passageLinks ?? []).filter(its)))],
    markedPassages: [...props.markedPassages, ...elsewhere.flatMap((page) => of(page, (page.markedPassages ?? []).filter(its)))],
    sectionLinks: [
      ...(props.sectionLinks ?? []),
      ...elsewhere.flatMap((page) =>
        of(page, (page.links ?? []).filter(({ materialId }) => materialId === material.id)).flatMap(({ id, sectionId }) => {
          const section = page.sections.find((one) => one.id === sectionId)
          return section ? [{ linkId: id, sectionId, title: section.title.trim() || 'Untitled section' }] : []
        }),
      ),
    ],
    keywordSuggestions: [...new Set([...props.keywordSuggestions, ...elsewhere.flatMap((page) => (page.markedPassages ?? []).flatMap(({ keywords }) => keywords))])],
    pageOf: (id) => {
      const page = from.get(id)
      return page && (page.title.trim() || 'Untitled')
    },
    onJumpPassage: (link) => {
      const page = from.get(link.id)
      const { sectionId, state, start, end } = link.manuscript
      if (page) onOpenPage?.(page.id, sectionId, state === 'attached' ? { start, end } : undefined)
      else props.onJumpPassage(link)
    },
    onJumpSection: (sectionId) => {
      const page = elsewhere.find(({ sections }) => sections.some(({ id }) => id === sectionId))
      if (page) onOpenPage?.(page.id, sectionId)
      else props.onJumpSection?.(sectionId)
    },
  }
}
