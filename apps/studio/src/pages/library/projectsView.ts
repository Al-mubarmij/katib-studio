/**
 * WHICH PROJECTS A SURFACE OFFERS, as pure functions — no React, no storage — so the
 * pages stay thin and the rules can be tested on their own.
 *
 * It began as the front door's list rules and is now the one home for all of them
 * (ADR 0049 §2): the front door's own rows and the destinations "Import older writing"
 * offers. (`File ▸ Move to` read this list too until ADR 0135 cut that act.) Surfaces
 * asking "which projects should I put in front of the writer?" must not answer it in
 * different ways — that is how the fallback project ended up pre-selected in the import
 * panel while the front door was already hiding it.
 *
 * Everything here is plain, honest text (ADR 0004): counts are words, never a badge,
 * a pill or a coloured dot.
 */
import { groupDocumentsByProject, projectIsWorthShowing, type Project } from '@katib/core'

/**
 * What a project row says about how much is in it.
 *
 * It used to take a filtered count AND a total, because the old document-first home
 * showed a format filter above a grouped document list and a header must never read
 * "No documents" over a project holding five. The front door lists PROJECTS and has no
 * document filter, so there is one number again (ADR 0049 §3).
 */
export function projectCountLabel(count: number): string {
  if (count === 0) return 'No documents'
  return `${count} document${count === 1 ? '' : 's'}`
}

/** One project as the front door lists it — the row's whole model, computed once. */
export interface ProjectRowModel {
  project: Project
  /** The production kind's own label, from the pack (never hardcoded — ADR 0002). */
  typeLabel: string
  /** How many documents the project holds. */
  documentCount: number
  /** ISO — see `frontDoorProjects` for why this is not simply `project.updatedAt`. */
  lastWorkedAt: string
}

/** The one shape this module needs from a library summary. */
interface FiledDocument {
  projectId?: string
  updatedAt: string
}

/**
 * What each project holds — through core's `groupDocumentsByProject`, which is the ONE
 * place membership is resolved.
 *
 * IT USED TO BE A LOCAL `projectIdOf` LOOP, and that loop quietly dropped half the rule.
 * `projectIdOf` answers what a document's `projectId` FIELD says; it cannot know whether
 * that project still exists. `groupDocumentsByProject` does the second half — `byId.get(…)
 * ?? fallback` — so a document naming a project that has since been deleted counts into
 * the fallback project instead of vanishing from every count in the studio. Rewriting the
 * loop here without that line is what let a restored document become invisible: no row
 * held it, so no row showed it.
 *
 * The two facts are one decision, so they live in one function. This is that function's
 * only production caller; keeping the count local and the fallback in core would be the
 * same split all over again.
 */
function heldBy(
  documents: readonly FiledDocument[],
  projects: readonly Project[],
): Map<string, { count: number; last: string }> {
  const held = new Map<string, { count: number; last: string }>()
  for (const group of groupDocumentsByProject(documents, projects)) {
    if (group.documents.length === 0) continue
    let last = ''
    for (const doc of group.documents) if (doc.updatedAt > last) last = doc.updatedAt
    held.set(group.project.id, { count: group.documents.length, last })
  }
  return held
}

/**
 * The projects a surface may OFFER as a place to put work, most recently worked on
 * first — the same set and the same order the front door lists, without the row model.
 *
 * `projectIsWorthShowing` (core) is the one answer to "is this a shelf the writer made",
 * so the fallback project appears here only while it actually holds documents, and
 * disappears again the moment its last document is moved out or deleted. That is what
 * makes the retirement honest rather than silent (ADR 0049 §2): nothing on disk is
 * rewritten and nothing is hidden while it still holds the writer's work — but the
 * fallback is never the place new work is steered into.
 *
 * `exclude` is for the destination lists — a caller drops the rows that make no sense
 * as a destination, above all the fallback, because nobody chooses to put something
 * INTO the container they never asked for (core's own reasoning on
 * `projectIsWorthShowing`).
 *
 * Pure: neither input array is mutated.
 */
export function offerableProjects(
  projects: readonly Project[],
  documents: readonly FiledDocument[],
  exclude: (project: Project) => boolean = () => false,
): Project[] {
  const held = heldBy(documents, projects)
  return projects
    .filter((project) => projectIsWorthShowing(project, held.get(project.id)?.count ?? 0))
    .filter((project) => !exclude(project))
    .sort((a, b) => {
      const left = held.get(a.id)?.last ?? a.updatedAt
      const right = held.get(b.id)?.last ?? b.updatedAt
      return right.localeCompare(left) || a.id.localeCompare(b.id)
    })
}

/**
 * The projects the front door lists, most recently worked on first.
 *
 * THE HONESTY POINT. "Last updated" for a project cannot be `project.updatedAt`: that
 * field is stamped when the project record itself changes (a rename), and writing all
 * afternoon in a project never touches it. A row reading "3 weeks ago" over work done
 * this morning is exactly the kind of confident-but-wrong number ADR 0004 forbids. So
 * the row shows the most recent `updatedAt` among the project's own DOCUMENTS, which is
 * when the job was really last worked on, and falls back to the project's own timestamp
 * only when it holds nothing to read.
 *
 * The recency order is the convention every surveyed launch surface uses for the list
 * it puts in front of you — Premiere's recents grid, Xcode's recents, Resolve's Project
 * Manager (`docs/studio/research/startup-and-project-models.md`).
 *
 * A project not worth showing is left out: `projectIsWorthShowing` (core) is the ONE
 * answer to "is this a shelf the writer made", so the empty fallback project stays
 * hidden here exactly as it did on the shelf list before it (N10).
 *
 * Pure: neither input array is mutated, and the type label arrives as a lookup so this
 * module never has to know the pack registry exists.
 */
export function frontDoorProjects(
  projects: readonly Project[],
  documents: readonly FiledDocument[],
  typeLabelOf: (project: Project) => string,
): ProjectRowModel[] {
  const held = heldBy(documents, projects)

  return projects
    .map((project) => {
      const own = held.get(project.id)
      return {
        project,
        typeLabel: typeLabelOf(project),
        documentCount: own?.count ?? 0,
        lastWorkedAt: own?.last ?? project.updatedAt,
      }
    })
    .filter((row) => projectIsWorthShowing(row.project, row.documentCount))
    .sort(
      (a, b) =>
        b.lastWorkedAt.localeCompare(a.lastWorkedAt) ||
        // A stable tie-break, so two projects stamped in the same millisecond (a seeded
        // project and its Script) never swap places between renders.
        a.project.id.localeCompare(b.project.id),
    )
}

/**
 * THE LIBRARY WITH SHARED PROJECTS IN IT (S-5, ADR 0236 §1 point 3). A signed-in writer's
 * library holds, beside the projects on this machine, every project shared with them on the
 * server (`GET /api/projects`), the way Google Drive's own list and Figma's file browser hold a
 * person's own files beside the ones shared with them:
 *
 *  - a project on this machine that has been shared (`sharedId`) is one card, marked shared,
 *    naming its owner when that is someone else;
 *  - a project on the server with no copy on this machine is a card of its own, from the
 *    server's listing, marked the same way;
 *  - "Shared with me" keeps only the projects someone else owns (Drive's own "Shared with me").
 *
 * One list, most recently changed first, as the front door already orders its rows. With
 * accounts not shown (`sharing` null) the rows are exactly the front door's own, unmarked.
 * Pure: nothing is mutated.
 */
export interface SharedListing {
  id: string
  name: string
  ownerId: string
  ownerName: string
  /** Milliseconds since the epoch. */
  updatedAt: number
}

export type LibraryEntry =
  | { kind: 'local'; row: ProjectRowModel; shared: boolean; ownerName: string | null; at: number }
  | { kind: 'server'; listing: SharedListing; ownerName: string | null; at: number }

export function libraryEntries(
  rows: readonly ProjectRowModel[],
  sharing: { listings: readonly SharedListing[] | null; myId: string | null } | null,
  sharedWithMeOnly: boolean,
): LibraryEntry[] {
  if (!sharing) {
    return rows.map((row) => ({ kind: 'local', row, shared: false, ownerName: null, at: Date.parse(row.lastWorkedAt) || 0 }))
  }
  const listings = sharing.listings ?? []
  const byId = new Map(listings.map((listing) => [listing.id, listing]))
  const onThisMachine = new Set<string>()
  const ownerOf = (listing: SharedListing | undefined) => (listing && listing.ownerId !== sharing.myId ? listing.ownerName : null)
  const entries: LibraryEntry[] = rows.map((row) => {
    const sharedId = row.project.sharedId
    if (sharedId !== undefined) onThisMachine.add(sharedId)
    return {
      kind: 'local',
      row,
      shared: sharedId !== undefined,
      ownerName: sharedId === undefined ? null : ownerOf(byId.get(sharedId)),
      at: Date.parse(row.lastWorkedAt) || 0,
    }
  })
  for (const listing of listings) {
    if (onThisMachine.has(listing.id)) continue
    entries.push({ kind: 'server', listing, ownerName: ownerOf(listing), at: listing.updatedAt })
  }
  const shown = sharedWithMeOnly ? entries.filter((entry) => entry.ownerName !== null) : entries
  return shown.sort((a, b) => b.at - a.at)
}
