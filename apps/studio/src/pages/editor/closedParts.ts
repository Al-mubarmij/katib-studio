import { useEffect, useState } from 'react'
import { partsListed, type DocumentSummary, type StudioDocument } from '@katib/core'
import { findFormat, type ProjectType } from '@katib/packs'
import type { TreePart } from './projectTreeModel'

const NONE: Readonly<Record<string, readonly TreePart[]>> = {}

/**
 * The parts of a project's closed pages whose own root rows count and list them (a show's
 * Ideas and Questions, ADR 0238), read again as each is saved. One that would not load is left
 * out, and its row shows no count.
 */
export function useClosedParts(
  type: ProjectType,
  documents: readonly DocumentSummary[],
  openId: string | null,
  read: (id: string) => Promise<StudioDocument | undefined>,
): Readonly<Record<string, readonly TreePart[]>> {
  const [parts, setParts] = useState(NONE)
  const formats = type.rootNodes.flatMap((node) => (typeof node !== 'string' && node.page === 'parts' ? node.formatIds : []))
  const closed = documents.filter((doc) => formats.includes(doc.formatId) && doc.id !== openId)
  // The documents as last saved: the summaries are a new list on every refresh.
  const asSaved = closed.map((doc) => `${doc.id} ${doc.updatedAt}`).join()
  useEffect(() => {
    if (asSaved === '') return
    let live = true
    void Promise.all(asSaved.split(',').map((row) => read(row.split(' ')[0]!))).then((found) => {
      if (!live) return
      setParts(
        Object.fromEntries(
          found.flatMap((doc) =>
            doc
              ? [[doc.id, partsListed(doc.sections, findFormat(doc.formatId)).map(({ id, title, body }) => ({ id, title, empty: title.trim() === '' && body.trim() === '' }))]]
              : [],
          ),
        ),
      )
    })
    return () => {
      live = false
    }
  }, [asSaved, read])
  return parts
}
