import { describe, expect, it } from 'vitest'
import { createProject, withDefaultProject } from '@katib/core'
import { frontDoorProjects, libraryEntries, offerableProjects, projectCountLabel, type ProjectRowModel } from './projectsView'

const NOW = '2026-08-12T00:00:00.000Z'

/** A library summary, reduced to the two fields the front door's list reads. */
function doc(projectId: string | undefined, updatedAt: string) {
  return projectId === undefined ? { updatedAt } : { projectId, updatedAt }
}

/** Every offered project is one production kind while the wedge is finished. */
const TYPE = () => 'YouTube video'

describe('projectCountLabel', () => {
  it('counts in plain words', () => {
    expect(projectCountLabel(3)).toBe('3 documents')
    expect(projectCountLabel(1)).toBe('1 document')
    expect(projectCountLabel(0)).toBe('No documents')
  })
})

describe('frontDoorProjects (the front door\'s own list)', () => {
  it('lists nothing at all for a studio that has never made a project', () => {
    // A store that has never been written to still reads as exactly one project — the
    // fallback — and that one is not a shelf the writer made, so the front door is
    // honestly empty rather than showing a container nobody asked for.
    expect(frontDoorProjects(withDefaultProject([], NOW), [], TYPE)).toEqual([])
  })

  it('shows the fallback project once it actually holds writing', () => {
    const rows = frontDoorProjects(
      withDefaultProject([], NOW),
      [doc(undefined, '2026-08-19T09:00:00.000Z')],
      TYPE,
    )
    expect(rows.map((row) => row.project.id)).toEqual(['default'])
    expect(rows[0]?.documentCount).toBe(1)
  })

  /**
   * THE ORPHAN CASE (acceptance walkthrough, 2026-08-20).
   *
   * A document whose `projectId` names a project that no longer exists must still be
   * counted somewhere, or it is on no row at all — which is exactly what happened when a
   * project was deleted while its documents sat in Trash and one was then restored: the
   * studio held it and showed it nowhere. Core's `groupDocumentsByProject` has always
   * ended `byId.get(projectIdOf(doc)) ?? fallback`; this list re-derived membership
   * without that half. It goes through the shared function now.
   */
  it('counts a document whose project is GONE into the fallback, never into nowhere', () => {
    const rows = frontDoorProjects(
      withDefaultProject([], NOW),
      [doc('deleted-project', '2026-08-19T09:00:00.000Z')],
      TYPE,
    )
    expect(rows.map((row) => row.project.id)).toEqual(['default'])
    expect(rows[0]?.documentCount).toBe(1)
    // And it dates the row from the document, so the orphan is findable by recency too.
    expect(rows[0]?.lastWorkedAt).toBe('2026-08-19T09:00:00.000Z')
  })

  it('does not double-count an orphan against the project that still exists', () => {
    const rome = createProject({ id: 'rome', now: NOW, title: "Rome's roads" })
    const rows = frontDoorProjects(
      withDefaultProject([rome], NOW),
      [doc('rome', NOW), doc('deleted-project', NOW)],
      TYPE,
    )
    const byId = new Map(rows.map((row) => [row.project.id, row.documentCount]))
    expect(byId.get('rome')).toBe(1)
    expect(byId.get('default')).toBe(1)
  })

  it('carries the production kind and the count on each row', () => {
    const series = createProject({ id: 'series', now: NOW, title: 'Series' })
    const rows = frontDoorProjects(
      [series],
      [doc('series', NOW), doc('series', NOW)],
      () => 'YouTube video',
    )
    expect(rows[0]?.typeLabel).toBe('YouTube video')
    expect(rows[0]?.documentCount).toBe(2)
  })

  it('reads "last worked on" off the DOCUMENTS, not the project record', () => {
    // The project's own `updatedAt` is stamped when the record changes (a rename) and
    // never when the writer writes, so trusting it would print a confident wrong date.
    const series = createProject({ id: 'series', now: NOW, title: 'Series' })
    const rows = frontDoorProjects(
      [series],
      [doc('series', '2026-08-14T00:00:00.000Z'), doc('series', '2026-08-19T00:00:00.000Z')],
      TYPE,
    )
    expect(rows[0]?.lastWorkedAt).toBe('2026-08-19T00:00:00.000Z')
  })

  /**
   * The project's own timestamp is a SORT KEY here, not something the row prints.
   * `ProjectRow` shows no time at all for an empty project, because there is no honest
   * answer to "last worked on" for one — see its own test, and the comment above, which
   * is the rule this fallback would otherwise break.
   */
  it('falls back to the project\'s own timestamp for ORDERING when it holds nothing', () => {
    const empty = createProject({ id: 'empty', now: NOW, title: 'Nothing yet' })
    const rows = frontDoorProjects([empty], [], TYPE)
    expect(rows[0]?.lastWorkedAt).toBe(NOW)
    expect(rows[0]?.documentCount).toBe(0)
  })

  it('puts the most recently worked-on project first', () => {
    const older = createProject({ id: 'older', now: NOW, title: 'Older' })
    const newer = createProject({ id: 'newer', now: NOW, title: 'Newer' })
    const rows = frontDoorProjects(
      [older, newer],
      [doc('older', '2026-08-10T00:00:00.000Z'), doc('newer', '2026-08-20T00:00:00.000Z')],
      TYPE,
    )
    expect(rows.map((row) => row.project.id)).toEqual(['newer', 'older'])
  })

  it('keeps an empty project the writer MADE — it is a place to move things to', () => {
    const made = createProject({ id: 'made', now: NOW, title: 'Made on purpose' })
    expect(frontDoorProjects([made], [], TYPE).map((r) => r.project.id)).toEqual(['made'])
  })

  /**
   * THE FALLBACK'S WHOLE RETIREMENT, as one transition (ADR 0049 §2). Nothing on disk is
   * rewritten and nothing is hidden while the writer's work is still in there — the row
   * is on the front door, which is how they find it and open it. The moment the last
   * document is moved out, the row goes, and the writer never had to be told a migration
   * happened, because none did.
   */
  it('drops the fallback the moment its last document leaves', () => {
    const rome = createProject({ id: 'rome', now: NOW, title: "Rome's roads" })
    const before = frontDoorProjects(
      withDefaultProject([rome], NOW),
      [doc(undefined, '2026-08-19T09:00:00.000Z')],
      TYPE,
    )
    expect(before.map((row) => row.project.id)).toContain('default')

    // The same document, now filed in a real project. Nothing else changed.
    const after = frontDoorProjects(
      withDefaultProject([rome], NOW),
      [doc('rome', '2026-08-19T09:00:00.000Z')],
      TYPE,
    )
    expect(after.map((row) => row.project.id)).toEqual(['rome'])
  })
})

describe('offerableProjects (what a surface may offer as a destination)', () => {
  const rome = createProject({ id: 'rome', now: NOW, title: "Rome's roads" })
  const chernobyl = createProject({ id: 'chernobyl', now: NOW, title: 'Chernobyl' })

  it('offers nothing at all before the writer has made a project', () => {
    expect(offerableProjects(withDefaultProject([], NOW), [])).toEqual([])
  })

  it('offers the fallback only while it really holds documents', () => {
    const holding = offerableProjects(withDefaultProject([rome], NOW), [
      doc(undefined, '2026-08-19T00:00:00.000Z'),
    ])
    expect(holding.map((p) => p.id)).toContain('default')

    const emptied = offerableProjects(withDefaultProject([rome], NOW), [
      doc('rome', '2026-08-19T00:00:00.000Z'),
    ])
    expect(emptied.map((p) => p.id)).toEqual(['rome'])
  })

  it('puts the most recently worked-on project first, so a default can just take the head', () => {
    expect(
      offerableProjects([rome, chernobyl], [
        doc('rome', '2026-08-10T00:00:00.000Z'),
        doc('chernobyl', '2026-08-20T00:00:00.000Z'),
      ]).map((p) => p.id),
    ).toEqual(['chernobyl', 'rome'])
  })

  it('drops whatever the caller excludes — the current project, and the fallback', () => {
    const offered = offerableProjects(
      withDefaultProject([rome, chernobyl], NOW),
      [doc(undefined, NOW), doc('rome', NOW), doc('chernobyl', NOW)],
      (project) => project.id === 'default' || project.id === 'rome',
    )
    expect(offered.map((p) => p.id)).toEqual(['chernobyl'])
  })
})

describe('libraryEntries (S-12: one card per project)', () => {
  function row(id: string, lastWorkedAt: string, sharedId?: string): ProjectRowModel {
    const project = { ...createProject({ id, now: NOW, title: id }), ...(sharedId ? { sharedId } : {}) }
    return { project, typeLabel: 'YouTube video', documentCount: 1, lastWorkedAt }
  }
  // A local copy S-5 left linked to the server, and a project of the writer's own.
  const linked = row('mine', '2026-09-20T00:00:00.000Z', 'srv-mine')
  const plain = row('plain', '2026-09-22T00:00:00.000Z')
  const at = (iso: string) => Date.parse(iso)
  const listings = [
    { id: 'srv-mine', name: 'mine', ownerId: 'me', ownerName: 'Me', updatedAt: at('2026-09-21T00:00:00.000Z'), sharedAt: at('2026-09-01T00:00:00.000Z'), trashedAt: null },
    { id: 'srv-theirs', name: 'theirs', ownerId: 'sam', ownerName: 'Sam', updatedAt: at('2026-09-23T00:00:00.000Z'), sharedAt: at('2026-09-10T00:00:00.000Z'), trashedAt: null },
    { id: 'srv-lee', name: 'lee', ownerId: 'lee', ownerName: 'Lee', updatedAt: at('2026-09-19T00:00:00.000Z'), sharedAt: at('2026-09-18T00:00:00.000Z'), trashedAt: null },
  ]
  const keyOf = (entry: ReturnType<typeof libraryEntries>[number]) => (entry.kind === 'local' ? `local:${entry.row.project.id}` : `server:${entry.listing.id}:${entry.mine}`)

  it("is the front door's own rows while accounts are not shown, never a linked copy", () => {
    expect(libraryEntries([plain, linked], null, false).map(keyOf)).toEqual(['local:plain'])
  })

  it("lists every shared project once, from the server's list, beside the writer's own, newest first", () => {
    expect(libraryEntries([plain, linked], { listings, myId: 'me' }, false).map(keyOf)).toEqual([
      'server:srv-theirs:false',
      'local:plain',
      'server:srv-mine:true',
      'server:srv-lee:false',
    ])
  })

  it('keeps only what someone else owns under "Shared with me", the most recent share first', () => {
    expect(libraryEntries([plain, linked], { listings, myId: 'me' }, true).map(keyOf)).toEqual(['server:srv-lee:false', 'server:srv-theirs:false'])
  })

  it("takes the owner's trashed project off the list, and leaves it for everyone else", () => {
    const trashed = listings.map((listing) => ({ ...listing, trashedAt: at('2026-09-24T00:00:00.000Z') }))
    expect(libraryEntries([], { listings: trashed, myId: 'me' }, false).map(keyOf)).toEqual(['server:srv-theirs:false', 'server:srv-lee:false'])
  })

  it("shows the writer's own before the server's list has come back, and no linked copy", () => {
    expect(libraryEntries([linked, plain], { listings: null, myId: 'me' }, false).map(keyOf)).toEqual(['local:plain'])
  })
})
