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

/**
 * One fact on a project's card: its type, whose it is, how much is in it, when it was last
 * worked on (an ISO time, which the card says in words as it draws it).
 */
export type CardFact =
  | { kind: 'type'; text: string }
  | { kind: 'owner'; text: string }
  | { kind: 'count'; text: string }
  | { kind: 'time'; at: string }

/**
 * A CARD'S FACTS, IN ONE ORDER FOR EVERY CARD (ACCT-3): the type, the owner when the project is
 * someone else's (S-12), how many documents it holds, and when it was last worked on. The desk's
 * cards and the phone's rows draw them, for a project in this browser and for one on the account
 * alike, so a project reads the same wherever it is kept. A fact not known is left out, never
 * guessed: the count while this device holds no copy of an account project yet, and the time for
 * a project with no documents, which has nothing to read it from.
 */
export function cardFacts(facts: { typeLabel: string | null; owner?: string | null; documentCount: number | null; at: string | null }): CardFact[] {
  const out: CardFact[] = []
  if (facts.typeLabel !== null) out.push({ kind: 'type', text: facts.typeLabel })
  if (facts.owner) out.push({ kind: 'owner', text: facts.owner })
  if (facts.documentCount !== null) out.push({ kind: 'count', text: projectCountLabel(facts.documentCount) })
  if (facts.at !== null) out.push({ kind: 'time', at: facts.at })
  return out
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
 * THE LIBRARY WITH SHARED PROJECTS IN IT (S-5, rebuilt by S-12 from
 * `docs/studio/reference/patterns/a-shared-item-in-the-file-list.md`). One card per project on
 * every device: the writer's own projects from this device, and every shared project from the
 * person's list on the server (`GET /api/projects`), never from a copy on this device, so a
 * shared project is one project with one card wherever it is opened:
 *
 *  - a project of the writer's own that is still linked to the server (`sharedId`, S-5's frozen
 *    copy, until `live.adopt` has made it the shared project's copy) is not a card: the
 *    server's listing is;
 *  - a project the person owns and has moved to the Trash is on the Trash page, not here
 *    (`deleting-a-shared-item.md`); anyone else still has it here until it is deleted forever;
 *  - "Shared with me" keeps only what someone else owns, the most recent share first (Drive).
 *
 * One list, most recently changed first, as the front door already orders its rows. With
 * accounts not shown (`sharing` null) the rows are exactly the front door's own. Pure: nothing
 * is mutated.
 */
export interface SharedListing {
  id: string
  name: string
  ownerId: string
  ownerName: string
  /** Milliseconds since the epoch. */
  updatedAt: number
  /** When it was shared with this person. */
  sharedAt: number
  /** When its owner moved it to the Trash, or `null`. */
  trashedAt: number | null
  /** How many people are in it, its owner among them; one when only its owner is (ADR 0248: a
   *  project on the account is a shared project with its owner alone in it). */
  members?: number
}

export type LibraryEntry =
  | { kind: 'local'; row: ProjectRowModel; at: number }
  | { kind: 'server'; listing: SharedListing; mine: boolean; at: number }

export function libraryEntries<L extends SharedListing>(
  rows: readonly ProjectRowModel[],
  sharing: { listings: readonly L[] | null; myId: string | null } | null,
  sharedWithMeOnly: boolean,
): (Exclude<LibraryEntry, { kind: 'server' }> | { kind: 'server'; listing: L; mine: boolean; at: number })[] {
  const own = rows.filter((row) => row.project.sharedId === undefined).map((row) => ({ kind: 'local' as const, row, at: Date.parse(row.lastWorkedAt) || 0 }))
  if (!sharing) return own.sort((a, b) => b.at - a.at)
  const listed = (sharing.listings ?? [])
    .map((listing) => ({ kind: 'server' as const, listing, mine: listing.ownerId === sharing.myId, at: listing.updatedAt }))
    .filter((entry) => !(entry.mine && entry.listing.trashedAt !== null))
  if (sharedWithMeOnly) {
    return listed.filter((entry) => !entry.mine).sort((a, b) => b.listing.sharedAt - a.listing.sharedAt)
  }
  return [...own, ...listed].sort((a, b) => b.at - a.at)
}
