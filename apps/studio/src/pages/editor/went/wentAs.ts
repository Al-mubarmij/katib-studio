/** Which version of a page is the one that went to its readers, and whether its words are others now (ADR 0259
 *  point 8): what the page says over its writing, and what a folder says of it. */
import { pageMark, type DocumentVersion, type StudioDocument } from '@katib/core'
import { goneOut, WENT } from '@katib/core/goneOut'
import { formatFor } from '@katib/packs'

/** The version it went as: the newest one kept as it went, or, where its history came from elsewhere, the first
 *  save of it as gone. With none from before it went, as in a project duplicated without its history, nobody knows. */
export function wentAs(page: StudioDocument, versions: readonly DocumentVersion[]): DocumentVersion | null {
  const format = formatFor(page.formatId)
  const kept = versions.find(({ id, snapshot }) => id.startsWith(WENT) && goneOut(snapshot, format))
  if (kept) return kept
  const since = versions.findIndex(({ snapshot }) => !goneOut(snapshot, format))
  return versions[since - 1] ?? null
}
/** Its words are not the ones that went. */
export const changedSince = (page: StudioDocument, went: DocumentVersion): boolean => pageMark(page) !== pageMark(went.snapshot)
/** The studio's own hold on them (`StudioProvider`). */
interface Held {
  versions: (page: string) => DocumentVersion[]
}
/** The same of a page of the studio's. Its versions are read once for each time one is kept, and never as a letter
 *  is typed: `versions` is a new function then. */
const read = new WeakMap<Held['versions'], Map<string, DocumentVersion | null>>()
export function wentOf({ versions }: Held, page: StudioDocument): DocumentVersion | null {
  const of = read.get(versions) ?? read.set(versions, new Map()).get(versions)!
  let went = of.get(page.id)
  if (went === undefined) of.set(page.id, (went = wentAs(page, versions(page.id))))
  return went
}
/** "Changed since it was sent". */
export const sinceItWas = (word: string): string => `Changed since it was ${word.toLowerCase()}`
